import {
  Controller,
  Get,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';

interface StaffHorse {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
  ownership: string;
  published: boolean;
}

@Controller('api/staff/horses')
@UseGuards(SessionAuthGuard)
export class StaffHorsesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listForStaff(@Req() request: AuthenticatedRequest): Promise<StaffHorse[]> {
    const principal = request.principal!;

    if (
      !principal.roles.includes('staff') &&
      !principal.roles.includes('system_admin')
    ) {
      throw new ForbiddenException('Staff access required');
    }

    return this.db.query<StaffHorse>(`
      SELECT id::text, name_ar, name_en,
             horse_type, breed, color,
             ownership, published
      FROM horses
      ORDER BY id
    `);
  }
}
