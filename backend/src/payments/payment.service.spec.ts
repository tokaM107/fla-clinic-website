import { NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import type { SessionPrincipal } from '../auth/auth.types.js';
import { FakeInvoiceProvider } from './invoice-provider.js';
import { FakeProvider } from './fake-provider.js';
import type { PaymentConfiguration } from './payment-config.js';
import { PaymentService } from './payment.service.js';

const principal: SessionPrincipal = {
  userId: '7',
  displayName: 'Fictional Customer',
  roles: ['customer'],
  tokenHash: 'c'.repeat(64),
};

const configuration: PaymentConfiguration = {
  provider: 'fake',
  invoiceProvider: 'fake',
  rules: {
    requirement: 'full',
    depositAmountHalalas: null,
    timing: 'before_clinic_approval',
    holdMinutes: 10,
    methods: ['fake'],
    vatTreatment: 'unconfigured',
  },
};

const secret = 'test-webhook-secret-that-is-at-least-32-characters';

async function fixture(
  slot: 'none' | 'expired' = 'none',
  clinicApproved = false,
) {
  const attempt = {
    id: '10',
    booking_id: '42',
    provider_code: 'fake',
    provider_reference: 'fake_ref_1',
    amount_halalas: '125050',
    currency_code: 'SAR',
    status: 'pending',
    hold_expires_at: slot === 'expired' ? new Date(Date.now() - 60_000) : null,
    failure_code: null,
  };
  const state = {
    attemptStatus: 'pending',
    paymentStatus: 'pending' as string | null,
    bookingStatus: 'requested',
    requiresReview: false,
    eventIds: new Set<string>(),
    invoiceReferences: [] as string[],
  };
  const current = () => ({
    ...attempt,
    status: state.attemptStatus,
    booking_status: state.bookingStatus,
    booking_payment_status: state.paymentStatus,
    booking_slot_id: slot === 'expired' ? '88' : null,
    clinic_approved_at: clinicApproved ? new Date('2026-12-28T10:00:00Z') : null,
    booked_amount_halalas: '125050',
    booking_currency_code: 'SAR',
    requires_staff_payment_review: state.requiresReview,
  });
  const clientQuery = vi.fn(async (sql: string, values: unknown[] = []) => {
    if (sql.includes('INSERT INTO payment_webhook_events')) {
      const eventId = String(values[1]);
      if (state.eventIds.has(eventId)) return { rows: [], rowCount: 0 };
      state.eventIds.add(eventId);
      return { rows: [{ id: '1' }], rowCount: 1 };
    }
    if (sql.includes('FROM payment_attempts pa JOIN bookings b')) {
      return { rows: [current()], rowCount: 1 };
    }
    if (sql.includes('FROM appointment_slot_reservations')) {
      return {
        rows:
          slot === 'expired'
            ? [{ status: 'held', expires_at: new Date(Date.now() - 60_000) }]
            : [],
        rowCount: slot === 'expired' ? 1 : 0,
      };
    }
    if (sql.includes('SELECT $1::timestamptz > now()')) {
      return { rows: [{ active: false }], rowCount: 1 };
    }
    if (sql.includes("SET status = 'verification_failed'")) {
      state.attemptStatus = 'verification_failed';
    }
    if (sql.includes("SET status = $2, updated_at = now()")) {
      state.attemptStatus = String(values[1]);
    }
    if (sql.includes("SET status = $2, updated_at = now()")) {
      state.attemptStatus = String(values[1]);
    }
    if (sql.includes("SET payment_status = 'failed'")) {
      state.paymentStatus = 'failed';
      if (sql.includes('requires_staff_payment_review')) state.requiresReview = true;
    }
    if (sql.includes("SET payment_status = 'paid'")) {
      state.paymentStatus = 'paid';
      state.requiresReview ||= values[1] === true;
    }
    if (sql.includes("SET status = 'confirmed'")) state.bookingStatus = 'confirmed';
    if (sql.includes('INSERT INTO invoice_records')) {
      state.invoiceReferences.push('invoice-row-requested');
    }
    if (sql.includes('SELECT status FROM invoice_records')) {
      return { rows: [{ status: 'requested' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 1 };
  });
  const client = { query: clientQuery } as unknown as PoolClient;
  const query = vi.fn(async (sql: string) => {
    if (sql.includes('FROM payment_attempts') && !sql.includes('invoice_records')) {
      return [attempt];
    }
    if (sql.includes('INSERT INTO invoice_records')) {
      state.invoiceReferences.push('fake-invoice-1');
      return [];
    }
    return [];
  });
  const db = {
    query,
    transaction: vi.fn((work: (connection: PoolClient) => Promise<unknown>) =>
      work(client),
    ),
  } as unknown as DatabaseService;
  const provider = new FakeProvider(secret);
  const providerSession = await provider.createPayment({
    merchantReference: attempt.id,
    amountHalalas: attempt.amount_halalas,
    currency: 'SAR',
    idempotencyKey: `payment-attempt-${attempt.id}`,
  });
  attempt.provider_reference = providerSession.providerReference;
  const service = new PaymentService(
    db,
    provider,
    new FakeInvoiceProvider(),
    configuration,
  );
  return { service, provider, query, clientQuery, state, attempt };
}

describe('PaymentService webhook verification', () => {
  it.each(['wrong-amount', 'wrong-currency'] as const)(
    'does not treat a %s provider result as a successful payment', async (scenario) => {
      const { service, provider, state, attempt } = await fixture();
      const event = provider.resolve(attempt.provider_reference!, scenario)!;

      const result = await service.receiveWebhook(event.rawBody, event.signature);

      expect(result.paymentStatus).toBe('failed');
      expect(result.bookingStatus).toBe('requested');
      expect(result.requiresStaffReview).toBe(true);
      expect(state.attemptStatus).toBe('verification_failed');
    },
  );

  it('processes a delayed payment only after its signed success callback arrives', async () => {
    const { service, provider, state, attempt } = await fixture();
    expect(provider.resolve(attempt.provider_reference!, 'delayed')).toBeNull();
    expect(state.paymentStatus).toBe('pending');

    const event = provider.resolve(attempt.provider_reference!, 'success')!;
    const result = await service.receiveWebhook(event.rawBody, event.signature);

    expect(result.paymentStatus).toBe('paid');
    expect(state.attemptStatus).toBe('paid');
    expect(state.invoiceReferences).toHaveLength(1);
  });

  it('confirms the booking only after a verified payment and clinic approval', async () => {
    const { service, provider, state, attempt } = await fixture('none', true);
    const event = provider.resolve(attempt.provider_reference!, 'success')!;

    const result = await service.receiveWebhook(event.rawBody, event.signature);

    expect(result.paymentStatus).toBe('paid');
    expect(result.bookingStatus).toBe('confirmed');
    expect(state.bookingStatus).toBe('confirmed');
  });

  it('deduplicates a repeated signed webhook event', async () => {
    const { service, provider, state, attempt } = await fixture();
    const event = provider.resolve(attempt.provider_reference!, 'duplicate-webhook')!;
    const first = await service.receiveWebhook(event.rawBody, event.signature);
    const repeated = await service.receiveWebhook(event.rawBody, event.signature);

    expect(first.paymentStatus).toBe('paid');
    expect(repeated.duplicate).toBe(true);
    expect(state.invoiceReferences.length).toBeGreaterThanOrEqual(1);
  });

  it('flags paid appointment callbacks after the hold expires for staff review', async () => {
    const { service, provider, state, attempt } = await fixture('expired');
    const event = provider.resolve(attempt.provider_reference!, 'success')!;

    const result = await service.receiveWebhook(event.rawBody, event.signature);

    expect(result.paymentStatus).toBe('paid');
    expect(result.attemptStatus).toBe('paid_review_required');
    expect(result.bookingStatus).toBe('requested');
    expect(result.requiresStaffReview).toBe(true);
    expect(state.bookingStatus).toBe('requested');
  });

  it('does not reveal another customer’s payment record', async () => {
    const { service, query } = await fixture();
    query.mockResolvedValueOnce([]);
    await expect(service.getCustomerPayment('42', principal)).rejects.toThrow(
      NotFoundException,
    );
  });
});

describe('PaymentService start payment', () => {
  it('uses the stored booking snapshot and reuses one provider attempt for repeated pay clicks', async () => {
    const attempt = {
      id: '10',
      booking_id: '42',
      provider_code: 'fake',
      provider_reference: null as string | null,
      amount_halalas: '125050',
      currency_code: 'SAR',
      status: 'pending',
      hold_expires_at: null,
      failure_code: null,
    };
    const booking = {
      id: '42',
      customer_id: '7',
      status: 'requested',
      payment_status: null,
      booked_amount_halalas: '125050',
      currency_code: 'SAR',
      slot_id: null,
      clinic_approved_at: null,
      requires_staff_payment_review: false,
    };
    let attemptsCreated = 0;
    const clientQuery = vi.fn(async (sql: string, values: unknown[] = []) => {
      if (sql.includes('FROM bookings') && sql.includes('FOR UPDATE')) {
        return { rows: [booking], rowCount: 1 };
      }
      if (sql.includes('FROM payment_attempts')) {
        if (sql.includes("status = 'pending'")) {
          return { rows: attemptsCreated ? [attempt] : [], rowCount: attemptsCreated };
        }
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes('INSERT INTO payment_attempts')) {
        attemptsCreated++;
        expect(values[4]).toBe('125050');
        return { rows: [attempt], rowCount: 1 };
      }
      return { rows: [], rowCount: 1 };
    });
    const query = vi.fn(async () => []);
    const db = {
      query,
      transaction: vi.fn((work: (connection: PoolClient) => Promise<unknown>) =>
        work({ query: clientQuery } as unknown as PoolClient),
      ),
    } as unknown as DatabaseService;
    const provider = new FakeProvider(secret);
    const service = new PaymentService(
      db,
      provider,
      new FakeInvoiceProvider(),
      configuration,
    );

    const first = await service.startPayment('42', 'request-key-0001', principal);
    const repeated = await service.startPayment('42', 'request-key-0002', principal);

    expect(first.paymentAttemptId).toBe('10');
    expect(first.amountHalalas).toBe('125050');
    expect(first.currency).toBe('SAR');
    expect(first.testMode).toBe(true);
    expect(repeated.providerReference).toBe(first.providerReference);
    expect(attemptsCreated).toBe(1);
  });

  it('does not start payment for a booking owned by another customer', async () => {
    const query = vi.fn(async () => []);
    const db = {
      query,
      transaction: vi.fn((work: (connection: PoolClient) => Promise<unknown>) =>
        work({
          query: vi.fn(async () => ({ rows: [], rowCount: 0 })),
        } as unknown as PoolClient),
      ),
    } as unknown as DatabaseService;
    const service = new PaymentService(
      db,
      new FakeProvider(secret),
      new FakeInvoiceProvider(),
      configuration,
    );
    await expect(
      service.startPayment('42', 'request-key-0001', principal),
    ).rejects.toThrow(NotFoundException);
  });
});
