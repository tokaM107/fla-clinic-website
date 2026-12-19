import { Controller, Get, Inject } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

interface PublicService {
  id: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  base_price: string | null;
  bookable: boolean;
}

@Controller('api/services')
export class ServicesController {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  @Get()
  listPublished() {
    return this.db.query<PublicService>(`
      SELECT id, name_ar, name_en, description_ar, description_en, base_price, bookable
      FROM services
      WHERE published = true
      ORDER BY id
    `);
  }
}
