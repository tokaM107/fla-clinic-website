import {
  Controller,
  ForbiddenException,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';

interface BookingRead {
  id: string;
  service_id: string | null;
  package_id: string | null;
  service_name_ar: string;
  service_name_en: string;
  booking_method: string;
  status: string;
  payment_status: string | null;
  booked_total: string | null;
  booked_currency: string | null;
  reviewed_at: Date | null;
  requested_date: string | null;
  created_at: Date;
}

@Controller('api/account/bookings')
@UseGuards(SessionAuthGuard)
export class AccountBookingsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listMine(@Req() request: AuthenticatedRequest): Promise<BookingRead[]> {
    const principal = request.principal!;
    if (!principal.roles.includes('customer')) {
      throw new ForbiddenException({
        code: 'CUSTOMER_ACCESS_REQUIRED',
        message: 'Customer access is required.',
      });
    }
    return this.db.query<BookingRead>(
      `SELECT b.id::text,
              b.service_id::text, b.package_id::text,
              COALESCE(s.name_ar, p.name_ar) AS service_name_ar,
              COALESCE(s.name_en, p.name_en) AS service_name_en,
              b.booking_method,
              b.status,
              b.payment_status,
              b.booked_total::text, b.booked_currency, b.reviewed_at,
              b.requested_date::text,
              b.created_at
       FROM bookings b
       LEFT JOIN services s ON s.id = b.service_id
       LEFT JOIN packages p ON p.id = b.package_id
       WHERE b.customer_id = $1
       ORDER BY b.created_at DESC, b.id DESC`,
      [principal.userId],
    );
  }
}
