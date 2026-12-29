import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';

interface BookingPayment {
  id: string;
  customer_id: string;
  customer_name: string;
  payment_status: string | null;
  payment_label: { ar: string; en: string } | null;
  booked_total: string | null;
  created_at: Date;
}

interface StaffBookingRead extends BookingPayment {
  reviewed_at: Date | null;
  booked_currency: string | null;
  payment_reference: string | null;
  invoice_reference: string | null;
  service_id: string | null;
  package_id: string | null;
  service_name_ar: string;
  service_name_en: string;
  booking_method: string;
  status: string;
  status_label: { ar: string; en: string };
  horses: { id: string; name_ar: string | null; name_en: string | null }[];
  requested_date: string | null;
  location: string | null;
  request_details: string | null;
  package_inclusions: { ar: string | null; en: string | null } | null;
  package_name_ar: string | null;
  package_name_en: string | null;
  starts_at: Date | null;
  ends_at: Date | null;
  duration_minutes: number | null;
}

const paymentFields = `
  b.id::text, b.customer_id::text, u.display_name AS customer_name,
  b.payment_status, b.booked_total::text, b.created_at,
  CASE WHEN b.payment_status IS NOT NULL THEN
    json_build_object(
      'ar', COALESCE(pay.label_ar, b.payment_status),
      'en', COALESCE(pay.label_en, b.payment_status)
    )
  END AS payment_label`;

const bookingQuery = `
  SELECT ${paymentFields},
         b.service_id::text, b.package_id::text, b.reviewed_at, b.booked_currency,
         b.payment_reference, b.invoice_reference,
         COALESCE(s.name_ar, p.name_ar) AS service_name_ar, COALESCE(s.name_en, p.name_en) AS service_name_en,
         b.booking_method, b.status,
         json_build_object(
           'ar', COALESCE(st.label_ar, b.status),
           'en', COALESCE(st.label_en, b.status)
         ) AS status_label,
         b.requested_date::text, b.location, b.request_details,
         b.package_inclusions, p.name_ar AS package_name_ar, p.name_en AS package_name_en,
         a.starts_at, a.ends_at,
         (EXTRACT(EPOCH FROM b.requested_duration) / 60)::float8 AS duration_minutes,
         ARRAY(
           SELECT json_build_object('id', h.id::text, 'name_ar', h.name_ar, 'name_en', h.name_en)
           FROM booking_horses bh
           JOIN horses h ON h.id = bh.horse_id
           WHERE bh.booking_id = b.id
           ORDER BY h.id
         ) AS horses
  FROM bookings b
  JOIN users u ON u.id = b.customer_id
  LEFT JOIN services s ON s.id = b.service_id
  LEFT JOIN packages p ON p.id = b.package_id
  LEFT JOIN appointment_slots a ON a.id = b.slot_id
  LEFT JOIN booking_status_labels st ON st.code = b.status
  LEFT JOIN payment_status_labels pay ON pay.code = b.payment_status`;

function validateBookingId(id: string) {
  if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
    throw new BadRequestException('Invalid booking ID');
  }
}

function reference(value: unknown) {
  if (typeof value !== 'string' || value.trim().length > 160) {
    throw new BadRequestException('Invalid payment or invoice reference');
  }
  return value.trim() || null;
}

@Controller('api/staff/bookings')
@UseGuards(SessionAuthGuard)
export class StaffBookingsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listForStaff(
    @Req() request: AuthenticatedRequest,
  ): Promise<StaffBookingRead[]> {
    requireStaff(request);
    return this.db.query<StaffBookingRead>(
      `${bookingQuery} ORDER BY b.created_at DESC, b.id DESC`,
    );
  }

  @Get('payments')
  listPayments(
    @Req() request: AuthenticatedRequest,
  ): Promise<BookingPayment[]> {
    requireStaff(request);
    return this.db.query<BookingPayment>(`
      SELECT ${paymentFields}
      FROM bookings b
      JOIN users u ON u.id = b.customer_id
      LEFT JOIN payment_status_labels pay ON pay.code = b.payment_status
      WHERE b.payment_status IS NOT NULL OR b.booked_total IS NOT NULL
      ORDER BY b.created_at DESC, b.id DESC
    `);
  }

  @Patch(':id/review')
  async review(
    @Req() request: AuthenticatedRequest, @Param('id') id: string,
    @Body() body: { decision?: unknown; amount?: unknown; currency?: unknown } | null,
  ) {
    requireStaff(request);
    validateBookingId(id);
    const approve = body?.decision === 'approve';
    if (!approve && body?.decision !== 'reject') {
      throw new BadRequestException('Select a review decision');
    }
    const amount = approve && typeof body?.amount === 'string' ? body.amount.trim() : null;
    const currency = approve && typeof body?.currency === 'string' ? body.currency.trim().toUpperCase() : null;
    if (approve && (
      !amount || !/^\d{1,10}(?:\.\d{1,2})?$/.test(amount) ||
      !currency || !/^[A-Z]{3}$/.test(currency)
    )) {
      throw new BadRequestException('Enter the final amount and currency');
    }

    const [booking] = await this.db.query(`
      UPDATE bookings
      SET reviewed_at = now(), reviewed_by = $2,
          status = CASE WHEN $3::boolean THEN 'requested' ELSE 'rejected' END,
          booked_total = $4, booked_currency = $5,
          payment_status = CASE WHEN $3::boolean THEN 'pending' ELSE NULL END
      WHERE id = $1 AND status = 'requested' AND reviewed_at IS NULL
        AND booked_total IS NULL AND payment_status IS NULL
        AND booking_method IN ('package_request', 'breeding', 'request', 'flexible')
      RETURNING id::text, status, payment_status, booked_total::text, booked_currency, reviewed_at
    `, [id, request.principal!.userId, approve, amount, currency]);
    if (!booking) throw new ConflictException('The booking is not awaiting review');
    return booking;
  }

  @Patch(':id/references')
  async saveReferences(
    @Req() request: AuthenticatedRequest, @Param('id') id: string,
    @Body() body: { paymentReference?: unknown; invoiceReference?: unknown } | null,
  ) {
    requireStaff(request);
    validateBookingId(id);
    const [booking] = await this.db.query(`
      UPDATE bookings SET payment_reference = $2, invoice_reference = $3
      WHERE id = $1 AND status IN ('requested', 'confirmed')
        AND booked_total IS NOT NULL AND payment_status IS NOT NULL
      RETURNING id::text, payment_reference, invoice_reference
    `, [id, reference(body?.paymentReference), reference(body?.invoiceReference)]);
    if (!booking) throw new ConflictException('No payment has been requested for this booking');
    return booking;
  }

  @Get(':id')
  async getBooking(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<StaffBookingRead> {
    requireStaff(request);
    validateBookingId(id);
    const [booking] = await this.db.query<StaffBookingRead>(
      `${bookingQuery} WHERE b.id = $1`,
      [id],
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }
}
