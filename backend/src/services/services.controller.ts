import {
  BadRequestException, Body, ConflictException, Controller, Get, Inject, NotFoundException, Param, Patch, Post, Put, Req, UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';

const publicFields = `
  id::text, slug, name_ar, name_en, description_ar, description_en,
  base_price::text, currency, price_unit, policy_ar, policy_en, bookable
`;
const staffFields = `${publicFields}, published, booking_method, booking_location_required, catalogue_price_note`;

function readText(value: unknown, max: number, required = false) {
  const text = typeof value === 'string' ? value.trim() : null;
  if (text !== null && text.length <= max && (!required || text)) return text || null;
  if (value == null && !required) return null;
  throw new BadRequestException('Invalid service details.');
}

function serviceFields(body: unknown) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Service details are required.');
  }
  const input = body as Record<string, unknown>;
  const price = readText(input.price, 13);
  const currency = readText(input.currency, 3)?.toUpperCase() ?? null;
  const unit = readText(input.priceUnit, 10);
  if (
    (price === null ? currency !== null || unit !== null :
      !/^\d{1,10}(?:\.\d{1,2})?$/.test(price) || !currency || !/^[A-Z]{3}$/.test(currency)) ||
    (unit !== null && unit !== 'session' && unit !== 'month')
  ) {
    throw new BadRequestException('Invalid service price or status.');
  }

  return {
    input, price, currency,
    values: [
      readText(input.nameAr, 160, true), readText(input.nameEn, 160, true),
      readText(input.descriptionAr, 6000), readText(input.descriptionEn, 6000),
      readText(input.policyAr, 6000), readText(input.policyEn, 6000), price, currency, unit,
    ],
  };
}

const supportedBookingMethods = ['appointment', 'flexible', 'breeding', 'request'];

@Controller('api/services')
export class ServicesController {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  @Get()
  listPublished() {
    return this.db.query(`
      SELECT ${publicFields} FROM services WHERE published = true ORDER BY services.id
    `);
  }

  @Get(':slug')
  async findPublished(@Param('slug') slug: string) {
    const [service] = await this.db.query(`
      SELECT ${publicFields} FROM services WHERE published = true AND slug = $1
    `, [slug]);
    if (!service) throw new NotFoundException('Service not found.');
    return service;
  }
}

@Controller('api/staff/services')
@UseGuards(SessionAuthGuard)
export class StaffServicesController {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  @Get()
  listForStaff(@Req() request: AuthenticatedRequest) {
    requireStaff(request);
    return this.db.query(`SELECT ${staffFields} FROM services ORDER BY services.id`);
  }

  @Get(':slug')
  async find(@Req() request: AuthenticatedRequest, @Param('slug') slug: string) {
    requireStaff(request);
    const [service] = await this.db.query(`SELECT ${staffFields} FROM services WHERE slug = $1`, [slug]);
    if (!service) throw new NotFoundException('Service not found.');
    return service;
  }

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    requireStaff(request);
    const { input, values, price } = serviceFields(body);
    const slug = readText(input.slug, 100, true);
    const method = readText(input.bookingMethod, 20);
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      (method && !supportedBookingMethods.includes(method)) ||
      (method === null && (price !== null || input.locationRequired === true)) ||
      (input.locationRequired !== undefined && typeof input.locationRequired !== 'boolean')
    ) {
      throw new BadRequestException('Invalid service slug or booking settings.');
    }
    const [service] = await this.db.query(`
      INSERT INTO services (
        slug, name_ar, name_en, description_ar, description_en, policy_ar, policy_en,
        base_price, currency, price_unit, booking_method, booking_location_required
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (slug) DO NOTHING
      RETURNING ${staffFields}
    `, [slug, ...values, method, input.locationRequired === true]);
    if (!service) throw new ConflictException('Service slug is already in use.');
    return service;
  }

  @Patch(':slug/booking')
  async setBookable(
    @Req() request: AuthenticatedRequest, @Param('slug') slug: string,
    @Body() body: { bookable?: unknown } | null,
  ) {
    requireStaff(request);
    if (typeof body?.bookable !== 'boolean') throw new BadRequestException('Invalid booking status.');
    const [service] = await this.db.query(`
      UPDATE services SET bookable = $2::boolean
      WHERE slug = $1 AND (NOT $2::boolean OR (
        published AND booking_method IN ('appointment', 'flexible', 'breeding', 'request')
        AND (booking_method <> 'appointment' OR (base_price IS NOT NULL AND currency IS NOT NULL))
      ))
      RETURNING ${staffFields}
    `, [slug, body.bookable]);
    if (!service) throw new BadRequestException('Check service publication, workflow and price.');
    return service;
  }

  @Put(':slug')
  async update(@Req() request: AuthenticatedRequest, @Param('slug') slug: string, @Body() body: unknown) {
    requireStaff(request);
    const { input, values } = serviceFields(body);
    if (typeof input.published !== 'boolean' || typeof input.bookable !== 'boolean') {
      throw new BadRequestException('Invalid service status.');
    }
    const [service] = await this.db.query(`
      UPDATE services
      SET name_ar = $2, name_en = $3, description_ar = $4, description_en = $5,
          policy_ar = $6, policy_en = $7, base_price = $8::numeric, currency = $9,
          price_unit = $10, published = $11, bookable = $12
      WHERE slug = $1
        AND (booking_method IS NOT NULL OR $8::numeric IS NULL)
        AND (NOT $12 OR (
          booking_method IN ('appointment', 'flexible', 'breeding', 'request')
          AND (booking_method <> 'appointment' OR $8::numeric IS NOT NULL)
        ))
      RETURNING ${staffFields}
    `, [
      slug, ...values, input.published, input.bookable,
    ]);
    if (!service) {
      const [existing] = await this.db.query('SELECT 1 FROM services WHERE slug = $1', [slug]);
      if (!existing) throw new NotFoundException('Service not found.');
      throw new BadRequestException('Check the price and booking settings for this service.');
    }
    return service;
  }
}
