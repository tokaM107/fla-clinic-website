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

interface AccountHorse {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
  published: boolean;
}

@Controller('api/account/horses')
@UseGuards(SessionAuthGuard)
export class AccountHorsesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listMine(@Req() request: AuthenticatedRequest): Promise<AccountHorse[]> {
    const principal = request.principal!;
    if (!principal.roles.includes('customer')) {
      throw new ForbiddenException({
        code: 'CUSTOMER_ACCESS_REQUIRED',
        message: 'Customer access is required.',
      });
    }
    return this.db.query<AccountHorse>(
      `SELECT id::text, name_ar, name_en, horse_type, breed, color, published
       FROM horses
       WHERE ownership = 'customer' AND owner_id = $1
       ORDER BY id`,
      [principal.userId],
    );
  }
}
