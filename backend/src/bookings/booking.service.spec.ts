import { BadRequestException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import { BookingService } from './booking.service.js';

const principal = {
  userId: '7',
  displayName: 'Fictional Customer',
  roles: ['customer'],
  tokenHash: 'a'.repeat(64),
};

function setup(method: string) {
  const clientQuery = vi.fn(async (sql: string, _values?: unknown[]) => {
    if (sql.includes('FROM services')) {
      return { rows: [{ id: '3', booking_method: method }], rowCount: 1 };
    }
    if (sql.includes('FROM packages')) {
      return { rows: [{ id: '8', booking_method: 'package_request', package_inclusions: { ar: 'متابعة', en: 'Follow-up' } }], rowCount: 1 };
    }
    if (sql.includes('FROM horses')) {
      return {
        rows: [
          {
            id: '11',
            ownership: 'customer',
            owner_id: '7',
            published: false,
            horse_type: 'mare',
          },
        ],
        rowCount: 1,
      };
    }
    if (sql.includes('INSERT INTO bookings')) {
      return {
        rows: [
          {
            id: '21',
            status: 'requested',
            created_at: new Date('2026-12-20T10:00:00Z'),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 1 };
  });
  const client = { query: clientQuery } as unknown as PoolClient;
  const db = {
    transaction: vi.fn((work: (connection: PoolClient) => Promise<unknown>) =>
      work(client),
    ),
  } as unknown as DatabaseService;
  return { service: new BookingService(db), clientQuery };
}

describe('BookingService', () => {
  it('saves flexible requests as provisional and leaves unconfirmed price/payment unset', async () => {
    const { service, clientQuery } = setup('flexible');
    const result = await service.create(
      {
        serviceId: '3',
        horses: [{ horseId: '11', role: 'mare' }],
        schedule: {
          kind: 'flexible',
          startDate: '2030-02-28',
          duration: { value: 2, unit: 'day' },
        },
      },
      principal,
    );

    expect(result.status).toBe('requested');
    expect(result.nextStep).toBe('booking_received');
    const insert = clientQuery.mock.calls.find(([sql]) =>
      sql.includes('INSERT INTO bookings'),
    );
    expect(insert?.[0]).toContain("NULL, 'requested', NULL");
    expect(insert?.[1]).toEqual([
      '7',
      '3',
      null,
      'flexible',
      null,
      '2030-02-28',
      '2 day',
      null,
      null,
      null,
    ]);
  });

  it('saves an independent package request with inclusions and no payable amount', async () => {
    const { service, clientQuery } = setup('appointment');
    const result = await service.create({
      packageId: '8',
      horses: [{ horseId: '11', role: 'mare' }],
      schedule: { kind: 'request' },
      details: { requestText: 'Artificial insemination' },
    }, principal);
    expect(result.status).toBe('requested');
    expect(clientQuery).not.toHaveBeenCalledWith(expect.stringContaining('FROM services'), expect.anything());
    expect(clientQuery).toHaveBeenCalledWith(expect.stringContaining("NULL, 'requested', NULL"), [
      '7', null, '8', 'package_request', null, null, null, null,
      '{"requestText":"Artificial insemination"}', { ar: 'متابعة', en: 'Follow-up' },
    ]);
  });

  it('rejects payloads that select a service and a package together', async () => {
    const { service } = setup('appointment');
    await expect(service.create({
      serviceId: '3', packageId: '8', schedule: { kind: 'request' },
    }, principal)).rejects.toThrow(BadRequestException);
  });

  it('requires the schedule shape configured for the selected service', async () => {
    const { service } = setup('appointment');
    await expect(
      service.create(
        {
          serviceId: '3',
          schedule: { kind: 'request' },
        },
        principal,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('does not accept caller-supplied customer identity or booking state', async () => {
    const { service } = setup('request');
    await expect(
      service.create(
        {
          serviceId: '3',
          customerId: '8',
          status: 'confirmed',
          schedule: { kind: 'request' },
        },
        principal,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('persists breeding bookings as requested without adding horse conflict checks', async () => {
    const { service, clientQuery } = setup('breeding');
    const result = await service.create(
      {
        serviceId: '3',
        horses: [{ horseId: '11', role: 'mare' }],
        schedule: { kind: 'request' },
      },
      principal,
    );
    expect(result.status).toBe('requested');
    expect(clientQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO booking_horses'),
      ['21', '11', 'mare'],
    );
  });
});
