import { ForbiddenException } from '@nestjs/common';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import { AccountBookingsController } from './account-bookings.controller.js';
import { StaffBookingsController } from './staff-bookings.controller.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';

const request = (userId: string, roles: string[]) =>
  ({
    principal: {
      userId,
      roles,
      displayName: 'Fictional',
      tokenHash: 'b'.repeat(64),
    },
  }) as AuthenticatedRequest;

describe('booking read access', () => {
  it('scopes customer reads to the authenticated customer ID', async () => {
    const query = vi.fn().mockResolvedValue([{ id: '1' }]);
    const controller = new AccountBookingsController({
      query,
    } as unknown as DatabaseService);
    expect(await controller.listMine(request('12', ['customer']))).toEqual([
      { id: '1' },
    ]);
    expect(query).toHaveBeenCalledWith(
      expect.stringMatching(/WHERE b\.customer_id = \$1/i),
      ['12'],
    );
  });

  it('does not allow staff-only reads to customers', async () => {
    const query = vi.fn();
    const controller = new StaffBookingsController({
      query,
    } as unknown as DatabaseService);
    expect(() => controller.listForStaff(request('12', ['customer']))).toThrow(
      ForbiddenException,
    );
    expect(query).not.toHaveBeenCalled();
  });

  it('allows staff booking reads without customer scoping', async () => {
    const query = vi.fn().mockResolvedValue([{ id: '1', customer_id: '12' }]);
    const controller = new StaffBookingsController({
      query,
    } as unknown as DatabaseService);
    expect(await controller.listForStaff(request('20', ['staff']))).toEqual([
      { id: '1', customer_id: '12' },
    ]);
    const sql = query.mock.calls[0][0] as string;
    expect(sql).not.toMatch(/WHERE\s+b\.customer_id/i);
    expect(sql).toContain('JOIN users');
  });

  it('allows the system administrator category to read staff bookings', async () => {
    const query = vi.fn().mockResolvedValue([]);
    const controller = new StaffBookingsController({
      query,
    } as unknown as DatabaseService);
    await expect(
      controller.listForStaff(request('1', ['system_admin'])),
    ).resolves.toEqual([]);
    expect(query).toHaveBeenCalledOnce();
  });
});
