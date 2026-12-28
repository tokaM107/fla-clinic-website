import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import {
  parentFields,
  pedigreeQuery,
  validateHorseParents,
} from './horse-pedigree.js';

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

interface DisplayOption {
  code: string;
  label_ar: string;
  label_en: string;
}

interface HorseName {
  id: string;
  name_ar: string | null;
  name_en: string | null;
}

interface HorseEditorFields {
  sire_id: string | null;
  dam_id: string | null;
  embryo_transfer_program: boolean | null;
  embryo_transfer_role: string | null;
  mare_availability: string | null;
  production_record: string | null;
}

interface StaffHorseDetail extends StaffHorse, HorseEditorFields {
  owner_id: string | null;
  owner_name: string | null;
  color_options: DisplayOption[];
  breed_options: DisplayOption[];
  parent_options: (HorseName & {
    horse_type: string;
    color_ar: string | null;
    color_en: string | null;
  })[] | null;
  pedigree: (HorseName & { branch: string })[];
}

const catalogueFields = ['breed', 'color'] as const;
const mareFields = [
  'embryo_transfer_program',
  'embryo_transfer_role',
  'mare_availability',
  'production_record',
] as const;
const isHorseId = (id: string) =>
  /^[1-9]\d{0,18}$/.test(id) && BigInt(id) <= 9223372036854775807n;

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

    if (!isHorseId(id)) {
      throw new BadRequestException('Invalid horse ID');
    }

    const [horse] = await this.db.query<StaffHorseDetail>(
      `SELECT h.id::text, h.name_ar, h.name_en, h.horse_type,
              h.breed, h.color, h.ownership, h.published, h.labels,
              u.id::text AS owner_id, u.display_name AS owner_name,
              record.sire_id::text, record.dam_id::text,
              record.embryo_transfer_program, record.embryo_transfer_role,
              record.mare_availability, record.production_record,
              ARRAY(
                SELECT row_to_json(ancestor) FROM (${pedigreeQuery}) ancestor
              ) AS pedigree,
              CASE WHEN h.ownership = 'clinic' THEN ARRAY(
                SELECT json_build_object(
                  'id', candidate.id::text, 'name_ar', candidate.name_ar,
                  'name_en', candidate.name_en, 'horse_type', candidate.horse_type,
                  'color_ar', COALESCE(color.label_ar, candidate.color),
                  'color_en', COALESCE(color.label_en, candidate.color)
                )
                FROM horses candidate
                LEFT JOIN horse_display_labels color
                  ON color.field = 'color' AND color.code = candidate.color
                WHERE candidate.id <> h.id AND candidate.horse_type IN ('stallion', 'mare')
                ORDER BY candidate.id
              ) END AS parent_options,
              ${catalogueFields
                .map(
                  (field) => `ARRAY(
                SELECT json_build_object(
                  'code', code, 'label_ar', label_ar, 'label_en', label_en
                )
                FROM horse_display_labels
                WHERE field = '${field}'
                ORDER BY code
              ) AS ${field}_options`,
                )
                .join(',\n              ')}
       FROM staff_horse_display h
       JOIN horses record ON record.id = h.id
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
  @Patch(':id')
  async updateHorse(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ): Promise<{ id: string }> {
    requireStaff(request);

    if (!isHorseId(id)) {
      throw new BadRequestException('Invalid horse ID');
    }

    const fields = [
      'name_ar',
      'name_en',
      ...parentFields,
      ...mareFields,
      ...catalogueFields.flatMap((field) => [
        field,
        `${field}_label_ar`,
        `${field}_label_en`,
      ]),
    ];

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('Expected a horse update');
    }

    const entries = Object.entries(body as Record<string, unknown>);
    if (
      entries.length === 0 ||
      entries.some(
        ([key, value]) =>
          !fields.includes(key) ||
          (value !== null &&
            typeof value !==
              (key === 'embryo_transfer_program' ? 'boolean' : 'string')),
      )
    ) {
      throw new BadRequestException('Invalid horse fields');
    }

    const update = Object.fromEntries(
      entries.map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() || null : value,
      ]),
    ) as Partial<HorseEditorFields> &
      Partial<Pick<StaffHorse, 'name_ar' | 'name_en' | 'breed' | 'color'>> &
      Partial<
        Record<
          | 'breed_label_ar'
          | 'breed_label_en'
          | 'color_label_ar'
          | 'color_label_en',
          string | null
        >
      >;
    const changesParents = parentFields.some((field) => field in update);
    const invalidParent = parentFields.find(
      (field) => update[field] != null && !isHorseId(update[field]),
    );
    if (invalidParent) {
      throw new BadRequestException({
        code: invalidParent === 'sire_id' ? 'invalidSire' : 'invalidDam',
        message: 'Invalid parent ID',
      });
    }

    return this.db.transaction(async (client) => {
      // Serialize pedigree writes before reading the graph, including edits to different horses.
      if (changesParents) {
        await client.query(
          "SELECT pg_advisory_xact_lock(hashtext('fla.horses.pedigree'))",
        );
      }
      const {
        rows: [horse],
      } = await client.query<
        Pick<
          StaffHorse,
          'name_ar' | 'name_en' | 'breed' | 'color' | 'ownership' | 'horse_type'
        > &
          HorseEditorFields
      >(
        `SELECT name_ar, name_en, breed, color, ownership, horse_type,
                sire_id::text, dam_id::text, embryo_transfer_program,
                embryo_transfer_role, mare_availability, production_record
         FROM horses WHERE id = $1 FOR NO KEY UPDATE`,
        [id],
      );

      if (!horse) throw new NotFoundException('Horse not found');
      if (horse.ownership !== 'clinic') {
        throw new ForbiddenException(
          'Customer-owned horses require a reviewed update',
        );
      }

      const next = { ...horse, ...update };

      if (!next.name_ar?.trim() && !next.name_en?.trim()) {
        throw new BadRequestException('At least one horse name is required');
      }

      if (
        (horse.horse_type !== 'mare' &&
          mareFields.some((field) => field in update)) ||
        (next.embryo_transfer_role !== null &&
          !['donor', 'recipient'].includes(next.embryo_transfer_role)) ||
        (next.mare_availability !== null &&
          !['for_sale', 'for_service', 'display_only'].includes(
            next.mare_availability,
          ))
      ) {
        throw new BadRequestException({
          code: 'invalidMareFields',
          message: 'Invalid mare fields',
        });
      }

      if (
        changesParents &&
        parentFields.some((field) => next[field] !== horse[field])
      ) {
        await validateHorseParents(client, id, next.sire_id, next.dam_id);
      }

      for (const field of catalogueFields) {
        const ar = update[`${field}_label_ar`];
        const en = update[`${field}_label_en`];

        if (ar !== undefined || en !== undefined) {
          if (!ar || !en || update[field] !== en) {
            throw new BadRequestException(
              `New ${field} requires Arabic and English names`,
            );
          }
          const inserted = await client.query(
            `INSERT INTO horse_display_labels (field, code, label_ar, label_en)
             VALUES ($1, $2, $3, $2)
             ON CONFLICT DO NOTHING`,
            [field, en, ar],
          );
          if (!inserted.rowCount) {
            throw new ConflictException({
              field,
              message: `This ${field} already exists`,
            });
          }
        } else if (next[field] != null && next[field] !== horse[field]) {
          const existing = await client.query(
            'SELECT 1 FROM horse_display_labels WHERE field = $1 AND code = $2',
            [field, next[field]],
          );
          if (!existing.rowCount) {
            throw new BadRequestException(
              `Select an existing ${field} or provide both names`,
            );
          }
        }
      }

      await client.query(
        `UPDATE horses SET name_ar = $2, name_en = $3, breed = $4, color = $5,
                sire_id = $6, dam_id = $7, embryo_transfer_program = $8,
                embryo_transfer_role = $9, mare_availability = $10, production_record = $11
         WHERE id = $1`,
        [
          id,
          next.name_ar,
          next.name_en,
          next.breed,
          next.color,
          next.sire_id,
          next.dam_id,
          next.embryo_transfer_program,
          next.embryo_transfer_role,
          next.mare_availability,
          next.production_record,
        ],
      );

      return { id };
    });
  }
}
