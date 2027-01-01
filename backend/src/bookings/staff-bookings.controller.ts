import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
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
  invoice_status: string | null;
  booked_total: string | null;
  booked_amount_halalas: string | null;
  currency_code: string;
  requires_staff_payment_review: boolean;
  created_at: Date;
}

interface StaffBookingRead extends BookingPayment {
  service_id: string;
  service_name_ar: string;
  service_name_en: string;
  booking_method: string;
  status: string;
  status_label: { ar: string; en: string };
  horses: { id: string; name_ar: string | null; name_en: string | null }[];
  requested_date: string | null;
  location: string | null;
  request_details: string | null;
  package_name_ar: string | null;
  package_name_en: string | null;
  starts_at: Date | null;
  ends_at: Date | null;
  duration_minutes: number | null;
}

const paymentFields = `
  b.id::text, b.customer_id::text, u.display_name AS customer_name,
  b.payment_status, b.booked_total::text, b.booked_amount_halalas::text,
  b.currency_code, b.requires_staff_payment_review, b.created_at,
  CASE WHEN b.payment_status IS NOT NULL THEN
    json_build_object(
      'ar', COALESCE(pay.label_ar, b.payment_status),
      'en', COALESCE(pay.label_en, b.payment_status)
    )
  END AS payment_label,
  (SELECT ir.status FROM invoice_records ir WHERE ir.booking_id = b.id
   ORDER BY ir.created_at DESC, ir.id DESC LIMIT 1) AS invoice_status`;

const bookingQuery = `
  SELECT ${paymentFields},
         b.service_id::text,
         s.name_ar AS service_name_ar, s.name_en AS service_name_en,
         b.booking_method, b.status,
         json_build_object(
           'ar', COALESCE(st.label_ar, b.status),
           'en', COALESCE(st.label_en, b.status)
         ) AS status_label,
         b.requested_date::text, b.location, b.request_details,
         p.name_ar AS package_name_ar, p.name_en AS package_name_en,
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
  JOIN services s ON s.id = b.service_id
  LEFT JOIN packages p ON p.id = b.package_id AND p.service_id = b.service_id
  LEFT JOIN appointment_slots a ON a.id = b.slot_id
  LEFT JOIN booking_status_labels st ON st.code = b.status
  LEFT JOIN payment_status_labels pay ON pay.code = b.payment_status`;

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

  @Get(':id')
  async getBooking(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<StaffBookingRead> {
    requireStaff(request);
    if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
      throw new BadRequestException('Invalid booking ID');
    }
    const [booking] = await this.db.query<StaffBookingRead>(
      `${bookingQuery} WHERE b.id = $1`,
      [id],
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }
}
