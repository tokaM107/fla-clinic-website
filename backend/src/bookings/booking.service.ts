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
  booking_location_required?: boolean;
  quote_transport_mode?: 'none' | 'optional' | 'required';
  package_inclusions?: { ar: string | null; en: string | null };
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

  async options(principal: SessionPrincipal) {
    const [horses, slots] = await Promise.all([
      this.db.query(`
        SELECT id::text, name_ar, name_en, horse_type
        FROM horses
        WHERE (ownership = 'clinic' AND published = true)
           OR (ownership = 'customer' AND owner_id = $1)
        ORDER BY id
      `, [principal.userId]),
      this.db.query(`
        SELECT s.id::text, s.starts_at
        FROM appointment_slots s
        WHERE s.is_open = true AND s.starts_at > now()
          AND NOT EXISTS (
            SELECT 1 FROM bookings b
            WHERE b.slot_id = s.id AND b.status NOT IN ('cancelled', 'rejected')
          )
        ORDER BY s.starts_at
      `),
    ]);
    return { horses, slots };
  }

  async create(raw: unknown, principal: SessionPrincipal) {
    const request = parseBookingRequest(raw);
    return this.db
      .transaction(async (client) => {
        const { rows: [item] } = request.packageId
          ? await client.query<ServiceRow>(
              `SELECT id::text, 'package_request' AS booking_method, quote_transport_mode,
                      jsonb_build_object('ar', features_ar, 'en', features_en) AS package_inclusions
               FROM packages WHERE id = $1 AND published = true`,
              [request.packageId],
            )
          : await client.query<ServiceRow>(
              `SELECT id::text, booking_method, booking_location_required
               FROM services WHERE id = $1 AND published = true AND bookable = true`,
              [request.serviceId],
            );
        if (!item) {
          throw new NotFoundException({
            code: request.packageId ? 'PACKAGE_NOT_AVAILABLE' : 'SERVICE_NOT_BOOKABLE',
            message: 'The selected catalogue item is unavailable for booking.',
          });
        }
        assertScheduleMatchesMethod(request, item.booking_method, item.booking_location_required);

        if (request.packageId) {
          const transportRequested = Boolean(request.location);
          if (
            (item.quote_transport_mode === 'none' && transportRequested) ||
            ((item.quote_transport_mode === 'required' || transportRequested) && !request.location)
          ) {
            throw new BadRequestException('Transport details do not match this package.');
          }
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
           booked_total, status, payment_status, package_inclusions
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7::interval, $8, $9,
           NULL, 'requested', NULL, $10
         )
         RETURNING id::text, status, created_at`,
          [
            principal.userId,
            request.serviceId ?? null,
            request.packageId ?? null,
            item.booking_method,
            slotId,
            requestedDate,
            requestedDuration,
            location,
            requestDetails,
            item.package_inclusions ?? null,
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
       WHERE s.id = $1 AND s.is_open = true AND s.starts_at > clock_timestamp()
         AND NOT EXISTS (
           SELECT 1 FROM bookings b
           WHERE b.slot_id = s.id AND b.status NOT IN ('cancelled', 'rejected')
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
      error.code === '23505'
    );
  }
}
