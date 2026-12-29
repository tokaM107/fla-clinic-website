import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';

interface RecentBooking {
  id: string;
  service: { ar: string; en: string };
  status: { ar: string; en: string };
  horses: { id: string; name_ar: string | null; name_en: string | null }[];
}

interface StaffDashboard {
  horse_count: number;
  customer_count: number;
  booking_count: number;
  recent_bookings: RecentBooking[];
}

@Controller('api/staff/dashboard')
@UseGuards(SessionAuthGuard)
export class StaffDashboardController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async overview(@Req() request: AuthenticatedRequest): Promise<StaffDashboard> {
    requireStaff(request);

    const [dashboard] = await this.db.query<StaffDashboard>(`
      SELECT (SELECT count(*)::int FROM horses) AS horse_count,
             (SELECT count(*)::int FROM user_roles WHERE role_code = 'customer') AS customer_count,
             (SELECT count(*)::int FROM bookings) AS booking_count,
             ARRAY(
               SELECT json_build_object(
                 'id', b.id::text,
                 'service', json_build_object('ar', COALESCE(s.name_ar, p.name_ar), 'en', COALESCE(s.name_en, p.name_en)),
                 'status', json_build_object(
                   'ar', COALESCE(l.label_ar, b.status),
                   'en', COALESCE(l.label_en, b.status)
                 ),
                 'horses', ARRAY(
                   SELECT json_build_object(
                     'id', h.id::text, 'name_ar', h.name_ar, 'name_en', h.name_en
                   )
                   FROM booking_horses bh
                   JOIN horses h ON h.id = bh.horse_id
                   WHERE bh.booking_id = b.id
                   ORDER BY h.id
                 )
               )
               FROM bookings b
               LEFT JOIN services s ON s.id = b.service_id
               LEFT JOIN packages p ON p.id = b.package_id
               LEFT JOIN booking_status_labels l ON l.code = b.status
               ORDER BY b.created_at DESC, b.id DESC
               LIMIT 5
             ) AS recent_bookings
    `);
    return dashboard;
  }
}
