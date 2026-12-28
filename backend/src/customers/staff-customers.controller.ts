import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';
import type { StaffHorse } from '../horses/staff-horses.controller.js';

interface StaffCustomer {
  id: string;
  display_name: string;
  horse_count: number;
}

interface CustomerDetail {
  id: string;
  display_name: string;
  horses: StaffHorse[];
}

@Controller('api/staff/customers')
@UseGuards(SessionAuthGuard)
export class StaffCustomersController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listForStaff(@Req() request: AuthenticatedRequest): Promise<StaffCustomer[]> {
    requireStaff(request);

    return this.db.query<StaffCustomer>(`
      SELECT u.id::text,
             u.display_name,
             COUNT(h.id)::int AS horse_count
      FROM users u
      JOIN user_roles r ON r.user_id = u.id
      LEFT JOIN horses h
        ON h.owner_id = u.id AND h.ownership = 'customer'
      WHERE r.role_code = 'customer'
      GROUP BY u.id, u.display_name
      ORDER BY u.id
    `);
  }

  @Get(':id')
  async getCustomerDetail(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<CustomerDetail> {
    requireStaff(request);

    if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
      throw new BadRequestException('Invalid customer ID');
    }

    const [customer] = await this.db.query<CustomerDetail>(
      `SELECT u.id::text,
              u.display_name,
              ARRAY(
                SELECT JSON_BUILD_OBJECT(
                  'id', h.id::text,
                  'name_ar', h.name_ar,
                  'name_en', h.name_en,
                  'horse_type', h.horse_type,
                  'breed', h.breed,
                  'color', h.color,
                  'ownership', h.ownership,
                  'published', h.published,
                  'labels', h.labels
                )
                FROM staff_horse_display h
                WHERE h.owner_id = u.id AND h.ownership = 'customer'
                ORDER BY h.id
              ) AS horses
       FROM users u
       JOIN user_roles r ON r.user_id = u.id
       WHERE r.role_code = 'customer' AND u.id = $1`,
      [id],
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }
}
