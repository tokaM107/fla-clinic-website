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

function setup(method: string, slotAvailable = true) {
  const clientQuery = vi.fn(async (sql: string, _values?: unknown[]) => {
    if (sql.includes('FROM services')) {
      return { rows: [{ id: '3', booking_method: method }], rowCount: 1 };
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
    if (sql.includes('FROM appointment_slots')) {
      return {
        rows: slotAvailable ? [{ id: '18' }] : [],
        rowCount: slotAvailable ? 1 : 0,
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
    ]);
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

  it('accepts an open future appointment slot and checks availability in the database', async () => {
    const { service, clientQuery } = setup('appointment');
    const result = await service.create(
      {
        serviceId: '3',
        schedule: { kind: 'appointment', slotId: '18' },
      },
      principal,
    );

    expect(result.status).toBe('requested');
    const slotCheck = clientQuery.mock.calls.find(([sql]) =>
      sql.includes('FROM appointment_slots'),
    );
    expect(slotCheck?.[0]).toMatch(/s\.starts_at > now\(\)/i);
    expect(slotCheck?.[0]).toMatch(/s\.is_open = true/i);
    expect(slotCheck?.[1]).toEqual(['18']);
  });

  it('rejects an unavailable or non-future appointment slot', async () => {
    const { service } = setup('appointment', false);
    await expect(
      service.create(
        {
          serviceId: '3',
          schedule: { kind: 'appointment', slotId: '18' },
        },
        principal,
      ),
    ).rejects.toThrow('The selected appointment slot is unavailable.');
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
