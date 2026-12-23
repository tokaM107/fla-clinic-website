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

interface StaffBookingRead {
  id: string;
  customer_id: string;
  customer_name: string;
  service_id: string;
  service_name_ar: string;
  service_name_en: string;
  booking_method: string;
  status: string;
  payment_status: string | null;
  booked_total: string | null;
  requested_date: string | null;
  location: string | null;
  request_details: string | null;
  created_at: Date;
}

@Controller('api/staff/bookings')
@UseGuards(SessionAuthGuard)
export class StaffBookingsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listForStaff(
    @Req() request: AuthenticatedRequest,
  ): Promise<StaffBookingRead[]> {
    const principal = request.principal!;
    if (
      !principal.roles.includes('staff') &&
      !principal.roles.includes('system_admin')
    ) {
      throw new ForbiddenException({
        code: 'STAFF_ACCESS_REQUIRED',
        message: 'Clinic staff access is required.',
      });
    }
    return this.db.query<StaffBookingRead>(`
      SELECT b.id::text,
             b.customer_id::text,
             u.display_name AS customer_name,
             b.service_id::text,
             s.name_ar AS service_name_ar,
             s.name_en AS service_name_en,
             b.booking_method,
             b.status,
             b.payment_status,
             b.booked_total::text,
             b.requested_date::text,
             b.location,
             b.request_details,
             b.created_at
      FROM bookings b
      JOIN users u ON u.id = b.customer_id
      JOIN services s ON s.id = b.service_id
      ORDER BY b.created_at DESC, b.id DESC
    `);
  }
}
