import { BadRequestException } from '@nestjs/common';
import type { PoolClient } from 'pg';

export const parentFields = ['sire_id', 'dam_id'] as const;

export async function validateHorseParents(
  client: PoolClient,
  horseId: string,
  sireId: string | null,
  damId: string | null,
) {
  const {
    rows: [result],
  } = await client.query<{
    invalid_sire: boolean;
    invalid_dam: boolean;
    cycle: boolean;
  }>(
    `WITH RECURSIVE ancestors(id) AS (
       SELECT id FROM horses WHERE id IN ($2::bigint, $3::bigint)
       UNION
       SELECT parent.id
       FROM ancestors a
       JOIN horses h ON h.id = a.id
       JOIN horses parent ON parent.id IN (h.sire_id, h.dam_id)
     )
     SELECT
       $2::bigint IS NOT NULL AND NOT EXISTS (
         SELECT FROM horses WHERE id = $2 AND horse_type = 'stallion'
       ) AS invalid_sire,
       $3::bigint IS NOT NULL AND NOT EXISTS (
         SELECT FROM horses WHERE id = $3 AND horse_type = 'mare'
       ) AS invalid_dam,
       EXISTS (SELECT FROM ancestors WHERE id = $1) AS cycle`,
    [horseId, sireId, damId],
  );

  if (result.invalid_sire) {
    throw new BadRequestException({
      code: 'invalidSire',
      message: 'The sire must be an existing stallion',
    });
  }
  if (result.invalid_dam) {
    throw new BadRequestException({
      code: 'invalidDam',
      message: 'The dam must be an existing mare',
    });
  }
  if (result.cycle) {
    throw new BadRequestException({
      code: 'pedigreeCycle',
      message: 'The parents would create a pedigree cycle',
    });
  }
}

export const pedigreeQuery = `
  WITH RECURSIVE family AS (
    SELECT id, name_ar, name_en, sire_id, dam_id, ''::text AS branch, ARRAY[id] AS visited
    FROM horses WHERE id = $1
    UNION ALL
    SELECT parent.id, parent.name_ar, parent.name_en, parent.sire_id, parent.dam_id,
           f.branch || link.side, f.visited || parent.id
    FROM family f
    CROSS JOIN LATERAL (VALUES ('s', f.sire_id), ('d', f.dam_id)) AS link(side, id)
    JOIN horses parent ON parent.id = link.id
    WHERE length(f.branch) < 5 AND NOT parent.id = ANY(f.visited)
  )
  SELECT id::text, name_ar, name_en, branch
  FROM family WHERE branch <> '' ORDER BY length(branch), branch DESC
`;
