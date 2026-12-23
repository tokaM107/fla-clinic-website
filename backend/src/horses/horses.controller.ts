import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

interface PublicHorse {
  id: string;
  name_ar: string | null;
  name_en: string | null;
  horse_type: string;
  breed: string | null;
  color: string | null;
}

@Controller('api/horses')
export class HorsesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listPublished(): Promise<PublicHorse[]> {
    return this.db.query<PublicHorse>(`
      SELECT id::text, name_ar, name_en, horse_type, breed, color
      FROM horses
      WHERE published = true
      ORDER BY id
    `);
  }
}
