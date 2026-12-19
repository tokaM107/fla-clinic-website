import { ForbiddenException } from '@nestjs/common';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { AccountHorsesController } from './account-horses.controller.js';

it('returns only the authenticated customer-owned horses', async () => {
  const query = vi
    .fn()
    .mockResolvedValue([{ id: '5', name_en: 'Fictional Mare' }]);
  const controller = new AccountHorsesController({
    query,
  } as unknown as DatabaseService);
  const request = {
    principal: {
      userId: '12',
      roles: ['customer'],
      displayName: 'Customer',
      tokenHash: 'c'.repeat(64),
    },
  } as AuthenticatedRequest;
  expect(await controller.listMine(request)).toEqual([
    { id: '5', name_en: 'Fictional Mare' },
  ]);
  expect(query).toHaveBeenCalledWith(
    expect.stringMatching(/ownership = 'customer' AND owner_id = \$1/i),
    ['12'],
  );
});

it('denies customer horse reads to staff principals', () => {
  const query = vi.fn();
  const controller = new AccountHorsesController({
    query,
  } as unknown as DatabaseService);
  const request = {
    principal: {
      userId: '20',
      roles: ['staff'],
      displayName: 'Staff',
      tokenHash: 'd'.repeat(64),
    },
  } as AuthenticatedRequest;
  expect(() => controller.listMine(request)).toThrow(ForbiddenException);
  expect(query).not.toHaveBeenCalled();
});
