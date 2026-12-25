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

interface HorseLabels {
  type: string;
  breed: string | null;
  color: string | null;
  ownership: string | null;
  publication: string | null;
}

export interface StaffHorse {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
  ownership: 'clinic' | 'customer';
  published: boolean;
  labels: Record<'ar' | 'en', HorseLabels>;
}

interface StaffHorseDetail extends StaffHorse {
  owner_id: string | null;
  owner_name: string | null;
}

@Controller('api/staff/horses')
@UseGuards(SessionAuthGuard)
export class StaffHorsesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listForStaff(@Req() request: AuthenticatedRequest): Promise<StaffHorse[]> {
    requireStaff(request);

    return this.db.query<StaffHorse>(`
      SELECT id::text, name_ar, name_en,
             horse_type, breed, color,
             ownership, published, labels
      FROM staff_horse_display
      ORDER BY id
    `);
  }

  @Get(':id')
  async getHorseDetail(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ): Promise<StaffHorseDetail> {
    requireStaff(request);

    if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) {
      throw new BadRequestException('Invalid horse ID');
    }

    const [horse] = await this.db.query<StaffHorseDetail>(
      `SELECT h.id::text, h.name_ar, h.name_en, h.horse_type,
              h.breed, h.color, h.ownership, h.published, h.labels,
              u.id::text AS owner_id, u.display_name AS owner_name
       FROM staff_horse_display h
       LEFT JOIN users u
         ON h.ownership = 'customer' AND u.id = h.owner_id
       WHERE h.id = $1`,
      [id],
    );

    if (!horse) {
      throw new NotFoundException('Horse not found');
    }

    return horse;
  }
}
