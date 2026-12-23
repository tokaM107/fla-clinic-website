import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import { HorsesController } from './horses.controller.js';

it('limits public horse reads to approved published display fields', async () => {
  const rows = [
    { id: '1', name_en: 'Fictional Horse', horse_type: 'stallion' },
  ];
  const query = vi.fn().mockResolvedValue(rows);
  const controller = new HorsesController({
    query,
  } as unknown as DatabaseService);
  expect(await controller.listPublished()).toEqual(rows);
  expect(query).toHaveBeenCalledWith(
    expect.stringMatching(/WHERE published = true/i),
  );
  const sql = query.mock.calls[0][0] as string;
  expect(sql).not.toMatch(
    /owner_id|owner_consent_at|approved_by|request_details/i,
  );
});
