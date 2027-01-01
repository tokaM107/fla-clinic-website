import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type { SessionPrincipal } from '../auth/auth.types.js';
import {
  assertScheduleMatchesMethod,
  durationInterval,
  parseBookingRequest,
} from './booking-request.js';

export const PROVISIONAL_BOOKING_STATUSES = [
  'requested',
  'confirmed',
  'rejected',
  'cancelled',
] as const;
export type ProvisionalBookingStatus =
  (typeof PROVISIONAL_BOOKING_STATUSES)[number];

interface ServiceRow {
  id: string;
  booking_method: string;
  base_price: string | null;
}

interface HorseRow {
  id: string;
  ownership: 'clinic' | 'customer';
  owner_id: string | null;
  published: boolean;
  horse_type: string;
}

interface CreatedBooking {
  id: string;
  status: ProvisionalBookingStatus;
  created_at: Date;
}

@Injectable()
export class BookingService {
  constructor(private readonly db: DatabaseService) {}

  async create(raw: unknown, principal: SessionPrincipal) {
    const request = parseBookingRequest(raw);
    return this.db
      .transaction(async (client) => {
        const serviceRows = await client.query<ServiceRow>(
          `SELECT id::text, booking_method, base_price::text
         FROM services
         WHERE id = $1 AND published = true AND bookable = true`,
          [request.serviceId],
        );
        const service = serviceRows.rows[0];
        if (!service) {
          throw new NotFoundException({
            code: 'SERVICE_NOT_BOOKABLE',
            message: 'The selected service is unavailable for booking.',
          });
        }
        assertScheduleMatchesMethod(request, service.booking_method);
        let bookedPrice = service.base_price ?? null;

        if (request.packageId) {
          const packages = await client.query<{ price: string | null }>(
            'SELECT price::text FROM packages WHERE id = $1 AND service_id = $2',
            [request.packageId, service.id],
          );
          if (!packages.rowCount) {
            throw new BadRequestException({
              code: 'PACKAGE_SERVICE_MISMATCH',
              message: 'The selected package does not belong to this service.',
            });
          }
          bookedPrice = packages.rows[0].price;
        }

        await this.validateHorses(client, request.horses, principal.userId);
        const slotId =
          request.schedule.kind === 'appointment'
            ? request.schedule.slotId
            : null;
        if (slotId) await this.lockAvailableSlot(client, slotId);

        const requestedDate =
          request.schedule.kind === 'flexible'
            ? request.schedule.startDate
            : null;
        const requestedDuration = durationInterval(request.schedule);
        const location = request.location
          ? JSON.stringify(request.location)
          : null;
        const details = {
          ...request.details,
          ...(request.customerNote
            ? { customerNote: request.customerNote }
            : {}),
        };
        const requestDetails = Object.keys(details).length
          ? JSON.stringify(details)
          : null;

        const bookingRows = await client.query<CreatedBooking>(
          `INSERT INTO bookings(
           customer_id, service_id, package_id, booking_method, slot_id,
           requested_date, requested_duration, location, request_details,
           booked_total, booked_amount_halalas, currency_code, status, payment_status
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7::interval, $8, $9,
           $10::numeric,
           CASE WHEN $10::numeric IS NULL THEN NULL
             ELSE round($10::numeric * 100)::bigint END,
           'SAR', 'requested', NULL
         )
         RETURNING id::text, status, created_at`,
          [
            principal.userId,
            service.id,
            request.packageId ?? null,
            service.booking_method,
            slotId,
            requestedDate,
            requestedDuration,
            location,
            requestDetails,
            bookedPrice,
          ],
        );
        const booking = bookingRows.rows[0];
        for (const horse of request.horses) {
          await client.query(
            `INSERT INTO booking_horses(booking_id, horse_id, participation_role)
           VALUES ($1, $2, $3)`,
            [booking.id, horse.horseId, horse.role],
          );
        }
        return {
          id: booking.id,
          status: booking.status,
          createdAt: booking.created_at,
          nextStep: 'booking_received',
        };
      })
      .catch((error: unknown) => {
        if (this.isUniqueViolation(error)) {
          throw new ConflictException({
            code: 'SLOT_UNAVAILABLE',
            message: 'The selected appointment slot is no longer available.',
          });
        }
        throw error;
      });
  }

  private async validateHorses(
    client: PoolClient,
    requested: { horseId: string; role: 'mare' | 'stallion' | 'other' }[],
    customerId: string,
  ): Promise<void> {
    const ids = requested.map(({ horseId }) => horseId);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException({
        code: 'DUPLICATE_HORSE',
        message: 'A horse may be included only once in a booking.',
      });
    }
    if (!ids.length) return;
    const result = await client.query<HorseRow>(
      `SELECT id::text, ownership, owner_id::text, published, horse_type
       FROM horses
       WHERE id = ANY($1::bigint[])
         AND ((ownership = 'clinic' AND published = true)
           OR (ownership = 'customer' AND owner_id = $2))`,
      [ids, customerId],
    );
    const byId = new Map(result.rows.map((horse) => [horse.id, horse]));
    for (const selection of requested) {
      const horse = byId.get(selection.horseId);
      if (!horse) {
        throw new BadRequestException({
          code: 'HORSE_NOT_AVAILABLE',
          message: 'One or more selected horses are unavailable.',
        });
      }
      if (selection.role !== 'other' && selection.role !== horse.horse_type) {
        throw new BadRequestException({
          code: 'HORSE_ROLE_MISMATCH',
          message: 'The selected horse does not match its booking role.',
        });
      }
    }
  }

  private async lockAvailableSlot(
    client: PoolClient,
    slotId: string,
  ): Promise<void> {
    const result = await client.query<{ id: string }>(
      `SELECT s.id::text
       FROM appointment_slots s
       WHERE s.id = $1 AND s.is_open = true
         AND s.starts_at > now()
         AND NOT EXISTS (
           SELECT 1 FROM appointment_slot_reservations r
           WHERE r.slot_id = s.id
             AND (r.status = 'confirmed'
               OR (r.status = 'held' AND r.expires_at > now()))
         )
       FOR UPDATE OF s`,
      [slotId],
    );
    if (!result.rowCount) {
      throw new ConflictException({
        code: 'SLOT_UNAVAILABLE',
        message: 'The selected appointment slot is unavailable.',
      });
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505' &&
      'constraint' in error &&
      error.constraint === 'one_active_reservation'
    );
  }
}
