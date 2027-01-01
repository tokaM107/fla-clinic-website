import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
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

interface SetupOptions {
  slotAvailable?: boolean;
  serviceAvailable?: boolean;
  packageAvailable?: boolean;
  bookingInsertError?: { code: string; constraint?: string };
  basePrice?: string | null;
  packagePrice?: string | null;
  horses?: {
    id: string;
    ownership: 'clinic' | 'customer';
    owner_id: string | null;
    published: boolean;
    horse_type: string;
  }[];
}

function setup(method: string, options: SetupOptions = {}) {
  const {
    slotAvailable = true,
    serviceAvailable = true,
    packageAvailable = true,
    bookingInsertError,
    basePrice = null,
    packagePrice = '125.00',
    horses = [
      {
        id: '11',
        ownership: 'customer',
        owner_id: '7',
        published: false,
        horse_type: 'mare',
      },
    ],
  } = options;
  const clientQuery = vi.fn(async (sql: string, _values?: unknown[]) => {
    if (sql.includes('FROM services')) {
      return {
        rows: serviceAvailable
          ? [{ id: '3', booking_method: method, base_price: basePrice }]
          : [],
        rowCount: serviceAvailable ? 1 : 0,
      };
    }
    if (sql.includes('FROM packages')) {
      return {
        rows: packageAvailable ? [{ price: packagePrice }] : [],
        rowCount: packageAvailable ? 1 : 0,
      };
    }
    if (sql.includes('FROM horses')) {
      return { rows: horses, rowCount: horses.length };
    }
    if (sql.includes('FROM appointment_slots')) {
      return {
        rows: slotAvailable ? [{ id: '18' }] : [],
        rowCount: slotAvailable ? 1 : 0,
      };
    }
    if (sql.includes('INSERT INTO bookings')) {
      if (bookingInsertError) throw bookingInsertError;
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
    expect(insert?.[0]).toContain("'SAR', 'requested', NULL");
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

  it('snapshots only the database service price in halalas, never a client amount', async () => {
    const { service, clientQuery } = setup('appointment', {
      basePrice: '250.75',
    });
    await service.create(
      {
        serviceId: '3',
        schedule: { kind: 'appointment', slotId: '18' },
      },
      principal,
    );

    const insert = clientQuery.mock.calls.find(([sql]) =>
      sql.includes('INSERT INTO bookings'),
    );
    expect(insert?.[0]).toContain('round($10::numeric * 100)::bigint');
    expect(insert?.[1]?.[9]).toBe('250.75');
  });

  it('snapshots the database package price instead of the service base price', async () => {
    const { service, clientQuery } = setup('flexible', {
      basePrice: '900.00',
      packagePrice: '600.25',
    });
    await service.create(
      {
        serviceId: '3',
        packageId: '9',
        horses: [{ horseId: '11', role: 'mare' }],
        schedule: {
          kind: 'flexible',
          startDate: '2030-02-28',
          duration: { value: 2, unit: 'day' },
        },
      },
      principal,
    );
    const insert = clientQuery.mock.calls.find(([sql]) =>
      sql.includes('INSERT INTO bookings'),
    );
    expect(insert?.[1]?.[9]).toBe('600.25');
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

  it('rejects missing, unpublished, or non-bookable services', async () => {
    const { service } = setup('request', { serviceAvailable: false });
    await expect(
      service.create(
        { serviceId: '3', schedule: { kind: 'request' } },
        principal,
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('rejects a package that is not linked to the selected service', async () => {
    const { service, clientQuery } = setup('flexible', {
      packageAvailable: false,
    });
    await expect(
      service.create(
        {
          serviceId: '3',
          packageId: '9',
          horses: [{ horseId: '11', role: 'mare' }],
          schedule: {
            kind: 'flexible',
            startDate: '2030-02-28',
            duration: { value: 2, unit: 'day' },
          },
        },
        principal,
      ),
    ).rejects.toThrow('The selected package does not belong to this service.');
    const packageCheck = clientQuery.mock.calls.find(([sql]) =>
      sql.includes('FROM packages'),
    );
    expect(packageCheck?.[1]).toEqual(['9', '3']);
  });

  it('does not allow a customer to book an unavailable private or unpublished horse', async () => {
    const { service } = setup('breeding', { horses: [] });
    await expect(
      service.create(
        {
          serviceId: '3',
          horses: [{ horseId: '99', role: 'mare' }],
          schedule: { kind: 'request' },
        },
        principal,
      ),
    ).rejects.toThrow('One or more selected horses are unavailable.');
  });

  it('rejects a selected horse whose type does not match its submitted role', async () => {
    const { service } = setup('breeding');
    await expect(
      service.create(
        {
          serviceId: '3',
          horses: [{ horseId: '11', role: 'stallion' }],
          schedule: { kind: 'request' },
        },
        principal,
      ),
    ).rejects.toThrow('The selected horse does not match its booking role.');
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
    const { service } = setup('appointment', { slotAvailable: false });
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

  it('turns a concurrent appointment-slot reservation collision into a clear conflict', async () => {
    const { service } = setup('appointment', {
      bookingInsertError: {
        code: '23505',
        constraint: 'one_active_reservation',
      },
    });
    await expect(
      service.create(
        {
          serviceId: '3',
          schedule: { kind: 'appointment', slotId: '18' },
        },
        principal,
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('does not misreport unrelated database uniqueness failures as slot collisions', async () => {
    const { service } = setup('appointment', {
      bookingInsertError: { code: '23505', constraint: 'another_constraint' },
    });
    await expect(
      service.create(
        {
          serviceId: '3',
          schedule: { kind: 'appointment', slotId: '18' },
        },
        principal,
      ),
    ).rejects.toMatchObject({ code: '23505', constraint: 'another_constraint' });
  });

  it('does not accept caller-supplied customer identity or booking state', async () => {
    const { service } = setup('request');
    await expect(
      service.create(
        {
          serviceId: '3',
          customerId: '8',
          status: 'confirmed',
          amountHalalas: '1',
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

  it('allows repeated use of the same stallion across breeding requests', async () => {
    const stallion = {
      id: '12',
      ownership: 'clinic' as const,
      owner_id: null,
      published: true,
      horse_type: 'stallion',
    };
    const { service, clientQuery } = setup('breeding', { horses: [stallion] });
    const request = {
      serviceId: '3',
      horses: [{ horseId: '12', role: 'stallion' as const }],
      schedule: { kind: 'request' as const },
    };

    await service.create(request, principal);
    await service.create(request, principal);

    expect(
      clientQuery.mock.calls.filter(([sql]) =>
        sql.includes('INSERT INTO booking_horses'),
      ),
    ).toHaveLength(2);
    expect(
      clientQuery.mock.calls.some(([sql]) =>
        sql.includes('FROM booking_horses'),
      ),
    ).toBe(false);
  });

  it('keeps flexible booking requests off fixed appointment slots', async () => {
    for (const serviceName of ['boarding', 'teasing']) {
      const { service, clientQuery } = setup('flexible');
      await service.create(
        {
          serviceId: '3',
          horses: [{ horseId: '11', role: 'mare' }],
          schedule: {
            kind: 'flexible',
            startDate: '2030-03-01',
            duration: { value: 2, unit: 'day' },
          },
          customerNote: serviceName,
        },
        principal,
      );
      expect(
        clientQuery.mock.calls.some(([sql]) =>
          sql.includes('FROM appointment_slots'),
        ),
      ).toBe(false);
    }
  });
});
