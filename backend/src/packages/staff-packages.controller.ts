import {
  BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, Patch, Post, Put, Req, UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';
import { packageDetailsQuery } from './packages.controller.js';

function readText(value: unknown, maxLength: number, required = false) {
  if (value == null && !required) return null;
  const text = typeof value === 'string' ? value.trim() : null;
  if (text === null || text.length > maxLength || (required && !text)) {
    throw new BadRequestException('Invalid package details.');
  }
  return text || null;
}

function readPackageBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Package details are required.');
  }
  return body as Record<string, unknown>;
}

function packageValues(input: Record<string, unknown>) {
  const nameAr = readText(input.nameAr, 160, true);
  const nameEn = readText(input.nameEn, 160, true);
  const transportMode = input.transportMode ?? 'none';
  const stallionFeeRequired = input.stallionFeeRequired ?? false;
  const price = readText(input.price, 13);
  const currency = readText(input.currency, 3)?.toUpperCase() ?? null;
  if (
    (transportMode !== 'none' && transportMode !== 'optional' && transportMode !== 'required') ||
    typeof stallionFeeRequired !== 'boolean' ||
    (price !== null && !/^\d{1,10}(?:\.\d{1,2})?$/.test(price)) ||
    (price !== null && (currency === null || !/^[A-Z]{3}$/.test(currency))) ||
    (price === null && currency !== null)
  ) {
    throw new BadRequestException('Invalid package details.');
  }

  return [
    nameAr, nameEn,
    readText(input.descriptionAr, 2000), readText(input.descriptionEn, 2000),
    readText(input.featuresAr, 2000), readText(input.featuresEn, 2000),
    readText(input.conditionsAr, 2000), readText(input.conditionsEn, 2000),
    readText(input.policyAr, 2000), readText(input.policyEn, 2000),
    price, currency, transportMode, stallionFeeRequired,
  ] as const;
}

@Controller('api/staff/packages')
@UseGuards(SessionAuthGuard)
export class StaffPackagesController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async getCatalogue(@Req() request: AuthenticatedRequest) {
    requireStaff(request);
    return this.db.query(`
      SELECT slug, name_ar, name_en, published, price::text, currency, quote_transport_mode
      FROM packages ORDER BY id DESC
    `);
  }

  @Get(':slug')
  async find(@Req() request: AuthenticatedRequest, @Param('slug') slug: string) {
    requireStaff(request);
    const [item] = await this.db.query(`${packageDetailsQuery} WHERE p.slug = $1`, [slug]);
    if (!item) throw new NotFoundException('Package not found.');
    return item;
  }

  @Get(':slug/fees')
  async getFees(@Req() request: AuthenticatedRequest, @Param('slug') slug: string) {
    requireStaff(request);
    const [horses, horseFees, transportFees] = await Promise.all([
      this.db.query("SELECT id::text, name_ar, name_en FROM horses WHERE horse_type = 'stallion' ORDER BY horses.id"),
      this.db.query(`
        SELECT f.horse_id::text AS key, f.amount::text, f.currency
        FROM package_horse_fees f JOIN packages p ON p.id = f.package_id WHERE p.slug = $1
        ORDER BY f.horse_id
      `, [slug]),
      this.db.query(`
        SELECT f.region_code AS key, f.amount::text, f.currency
        FROM package_transport_fees f JOIN packages p ON p.id = f.package_id WHERE p.slug = $1
        ORDER BY f.region_code
      `, [slug]),
    ]);
    return { horses, horseFees, transportFees };
  }

  @Put(':slug/fees')
  async saveFee(@Req() request: AuthenticatedRequest, @Param('slug') slug: string, @Body() body: unknown) {
    requireStaff(request);
    const input = readPackageBody(body);
    const key = readText(input.key, 60);
    const amount = readText(input.amount, 13);
    const currency = readText(input.currency, 3)?.toUpperCase();
    const isHorse = input.kind === 'horse';
    const validKey = key && (isHorse
      ? /^[1-9]\d{0,18}$/.test(key) && BigInt(key) <= 9223372036854775807n
      : /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key));
    if ((!isHorse && input.kind !== 'transport') || !validKey ||
        !amount || !/^\d{1,10}(?:\.\d{1,2})?$/.test(amount) ||
        !currency || !/^[A-Z]{3}$/.test(currency)) {
      throw new BadRequestException('Invalid package fee.');
    }

    const sql = isHorse ? `
      INSERT INTO package_horse_fees (package_id, horse_id, amount, currency)
      SELECT p.id, h.id, $3::numeric, $4 FROM packages p
      JOIN horses h ON h.id = $2 AND h.horse_type = 'stallion' WHERE p.slug = $1
      ON CONFLICT (package_id, horse_id) DO UPDATE SET amount = EXCLUDED.amount, currency = EXCLUDED.currency
      RETURNING amount::text, currency
    ` : `
      INSERT INTO package_transport_fees (package_id, region_code, amount, currency)
      SELECT p.id, $2, $3::numeric, $4 FROM packages p
      WHERE p.slug = $1 AND p.quote_transport_mode <> 'none'
      ON CONFLICT (package_id, region_code) DO UPDATE SET amount = EXCLUDED.amount, currency = EXCLUDED.currency
      RETURNING amount::text, currency
    `;
    const [fee] = await this.db.query(sql, [slug, key, amount, currency]);
    if (!fee) throw new BadRequestException('Check the package and fee settings.');
    return fee;
  }

  @Patch(':slug/publication')
  async setPublication(
    @Req() request: AuthenticatedRequest,
    @Param('slug') slug: string,
    @Body() body: { published?: unknown } | null,
  ) {
    requireStaff(request);
    if (typeof body?.published !== 'boolean') {
      throw new BadRequestException('A publication status is required.');
    }
    const [item] = await this.db.query(`
      UPDATE packages SET published = $2
      WHERE slug = $1 AND (NOT $2 OR price IS NULL OR currency IS NOT NULL)
      RETURNING slug, published
    `, [slug, body.published]);
    if (!item) throw new BadRequestException('Check the package and its currency before publishing.');
    return item;
  }

  @Put(':slug')
  async update(@Req() request: AuthenticatedRequest, @Param('slug') slug: string, @Body() body: unknown) {
    requireStaff(request);
    const [item] = await this.db.query<{ slug: string }>(`
      UPDATE packages SET
        name_ar = $2, name_en = $3, description_ar = $4, description_en = $5,
        features_ar = $6, features_en = $7, conditions_ar = $8, conditions_en = $9,
        policy_ar = $10, policy_en = $11, price = $12, currency = $13,
        quote_transport_mode = $14, quote_stallion_fee_required = $15
      WHERE slug = $1
      RETURNING slug
    `, [slug, ...packageValues(readPackageBody(body))]);
    if (!item) throw new NotFoundException('Package not found.');
    return item;
  }

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    requireStaff(request);
    const input = readPackageBody(body);
    const slug = readText(input.slug, 100, true);
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof input.published !== 'boolean') {
      throw new BadRequestException('Invalid package details.');
    }

    const saved = await this.db.query<{ slug: string }>(`
      INSERT INTO packages (
        slug, name_ar, name_en, description_ar, description_en, features_ar, features_en,
        conditions_ar, conditions_en, policy_ar, policy_en,
        price, currency, quote_transport_mode, quote_stallion_fee_required, published
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING slug
    `, [slug, ...packageValues(input), input.published]).catch((error: unknown) => {
      if (typeof error === 'object' && error && 'constraint' in error &&
          error.constraint === 'packages_slug_unique') {
        throw new ConflictException('This package URL is already in use.');
      }
      throw error;
    });

    return saved[0];
  }
}
