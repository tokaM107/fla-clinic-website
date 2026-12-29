import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import { DatabaseService } from '../database/database.service.js';

interface Money {
  amount: string;
  currency: string;
}

interface HorseFee {
  id: string;
  type: string;
  fee: Money | null;
}

interface QuotePricing {
  package_id: string;
  base: Money | null;
  stallion_fee_required: boolean;
  transport_mode: 'none' | 'optional' | 'required';
  transport: Money | null;
  horses: HorseFee[];
}

interface QuoteInput {
  horseIds: string[];
  transport?: { regionCode?: string };
}

function parseQuoteInput(raw: unknown): QuoteInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new BadRequestException('Invalid quote request.');
  }
  const { horseIds = [], transport, ...extra } = raw as Record<string, unknown>;
  if (
    Object.keys(extra).length ||
    !Array.isArray(horseIds) ||
    horseIds.length > 100 ||
    !horseIds.every((id): id is string =>
      typeof id === 'string' && /^[1-9]\d{0,18}$/.test(id) && BigInt(id) <= 9223372036854775807n,
    ) ||
    new Set(horseIds).size !== horseIds.length
  ) {
    throw new BadRequestException('Invalid or duplicate horse IDs.');
  }
  if (transport === undefined) return { horseIds };
  if (!transport || typeof transport !== 'object' || Array.isArray(transport)) {
    throw new BadRequestException('Invalid transport details.');
  }
  const { regionCode, ...other } = transport as Record<string, unknown>;
  if (
    Object.keys(other).length ||
    (regionCode !== undefined &&
      (typeof regionCode !== 'string' || regionCode.length > 60 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(regionCode)))
  ) {
    throw new BadRequestException('Invalid transport region code.');
  }
  return { horseIds, transport: { regionCode } };
}

function addAmounts(lines: Money[]): string {
  const minorUnits = lines.reduce((total, { amount }) => {
    const [whole, fraction = ''] = amount.split('.');
    return total + BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  }, 0n);
  return `${minorUnits / 100n}.${String(minorUnits % 100n).padStart(2, '0')}`;
}

@Controller('api/packages')
@UseGuards(SessionAuthGuard)
export class PackageQuotesController {
  constructor(private readonly db: DatabaseService) {}

  @Post(':slug/quote')
  @HttpCode(200)
  async quote(@Param('slug') slug: string, @Body() raw: unknown, @Req() request: AuthenticatedRequest) {
    const principal = request.principal!;
    if (!principal.roles.includes('customer')) {
      throw new ForbiddenException('Customer access is required.');
    }

    const input = parseQuoteInput(raw);
    const [pricing] = await this.db.query<QuotePricing>(`
      SELECT p.id::text AS package_id,
             p.quote_stallion_fee_required AS stallion_fee_required,
             p.quote_transport_mode AS transport_mode,
             CASE WHEN p.price <> 'NaN'::numeric AND p.currency IS NOT NULL
                  THEN json_build_object('amount', p.price::text, 'currency', p.currency) END AS base,
             CASE WHEN tf.package_id IS NOT NULL
                  THEN json_build_object('amount', tf.amount::text, 'currency', tf.currency) END AS transport,
             selected.horses
      FROM packages p
      LEFT JOIN package_transport_fees tf
        ON tf.package_id = p.id AND tf.region_code = $4 AND p.quote_transport_mode <> 'none'
      CROSS JOIN LATERAL (
        SELECT COALESCE(json_agg(json_build_object(
          'id', h.id::text,
          'type', h.horse_type,
          'fee', CASE WHEN hf.horse_id IS NOT NULL
                      THEN json_build_object('amount', hf.amount::text, 'currency', hf.currency) END
        ) ORDER BY h.id), '[]'::json) AS horses
        FROM horses h
        LEFT JOIN package_horse_fees hf ON hf.package_id = p.id AND hf.horse_id = h.id
        WHERE h.id = ANY($2::bigint[])
          AND ((h.ownership = 'clinic' AND h.published = true)
            OR (h.ownership = 'customer' AND h.owner_id = $3))
      ) selected
      WHERE p.slug = $1 AND p.published = true
    `, [slug, input.horseIds, principal.userId, input.transport?.regionCode ?? null]);

    if (!pricing) throw new NotFoundException('This package is unavailable for booking.');
    if (pricing.horses.length !== input.horseIds.length) {
      throw new BadRequestException('One or more selected horses are unavailable.');
    }
    if (input.transport && pricing.transport_mode === 'none') {
      throw new BadRequestException('Transport is unavailable for this package.');
    }

    const reasons: string[] = [];
    const lines: (Money & { kind: 'package' | 'horse' | 'transport'; horseId?: string })[] = [];
    if (pricing.base) lines.push({ kind: 'package', ...pricing.base });
    else reasons.push('PACKAGE_PRICE_UNAVAILABLE');

    if (pricing.horses.filter(({ type }) => type === 'mare').length !== 1) {
      reasons.push('HORSE_SELECTION_REQUIRED');
    }
    for (const horse of pricing.horses) {
      if (horse.fee) lines.push({ kind: 'horse', horseId: horse.id, ...horse.fee });
    }
    const stallions = pricing.horses.filter(({ type }) => type === 'stallion');
    if (pricing.stallion_fee_required && (!stallions.length || stallions.some(({ fee }) => !fee))) {
      reasons.push('HORSE_FEE_UNAVAILABLE');
    }

    if (pricing.transport_mode === 'required' || input.transport) {
      if (pricing.transport) lines.push({ kind: 'transport', ...pricing.transport });
      else reasons.push('TRANSPORT_FEE_UNAVAILABLE');
    }

    const currency = pricing.base?.currency;
    if (currency && lines.some((line) => line.currency !== currency)) {
      reasons.push('MIXED_CURRENCIES');
    }
    const estimate = !reasons.length && currency ? { amount: addAmounts(lines), currency } : null;

    return {
      packageId: pricing.package_id,
      status: 'requires_review',
      reasons: [...reasons, 'CLINIC_CONFIRMATION_REQUIRED'],
      lines,
      estimate,
      total: null,
    };
  }
}
