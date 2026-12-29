import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import { ServicesController } from './services.controller.js';

it('lists only published services, including paused bilingual entries', async () => {
  const rows = [{ id: '1', name_ar: 'كشف', name_en: 'Exam', bookable: false }];
  const query = vi.fn().mockResolvedValue(rows);
  const module = await Test.createTestingModule({
    controllers: [ServicesController],
    providers: [{ provide: DatabaseService, useValue: { query } }],
  }).compile();
  expect(await module.get(ServicesController).listPublished()).toEqual(rows);
  expect(query).toHaveBeenCalledWith(
    expect.stringMatching(/WHERE published = true\s+ORDER BY (?:services\.)?id/i),
  );
  await module.close();
});
