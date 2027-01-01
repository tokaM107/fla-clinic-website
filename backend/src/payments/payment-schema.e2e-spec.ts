import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { SessionPrincipal } from '../auth/auth.types.js';
import { DatabaseService } from '../database/database.service.js';
import { FakeProvider } from './fake-provider.js';
import { FakeInvoiceProvider } from './invoice-provider.js';
import type { CreateInvoiceInput, InvoiceProvider, ProviderInvoice } from './invoice-provider.js';
import { PaymentService } from './payment.service.js';

const integrationEnabled = process.env.PAYMENT_SCHEMA_INTEGRATION === '1';

class FailOnceInvoiceProvider implements InvoiceProvider {
  readonly code = 'integration-invoice';
  readonly testMode = true;
  calls = 0;
  private readonly successful = new FakeInvoiceProvider();

  async issueInvoice(input: CreateInvoiceInput): Promise<ProviderInvoice> {
    this.calls++;
    if (this.calls === 1) throw new Error('simulated invoice outage');
    return this.successful.issueInvoice(input);
  }
}

const configuration = {
  provider: 'fake' as const,
  invoiceProvider: 'fake-invoice' as const,
  rules: {
    requirement: 'full' as const, depositAmountHalalas: null,
    timing: 'before_clinic_approval' as const, holdMinutes: 10,
    methods: ['fake'], vatTreatment: 'unconfigured' as const,
  },
};

describe.skipIf(!integrationEnabled)('payment PostgreSQL integration', () => {
  let database: DatabaseService;
  let customerId: string;
  let staffId: string;
  let serviceId: string;
  let bookingId: string;
  let payment: PaymentService;

  const customerPrincipal = (): SessionPrincipal => ({
    userId: customerId, displayName: 'Payment schema integration',
    roles: ['customer'], tokenHash: 'd'.repeat(64),
  });

  async function createBooking() {
    const slot = await database.query<{ id: string }>(
      `INSERT INTO appointment_slots(starts_at, ends_at, is_open)
       VALUES (date_trunc('hour', now()) + interval '4 days' + $1::int * interval '15 minutes',
               date_trunc('hour', now()) + interval '4 days 15 minutes' + $1::int * interval '15 minutes', true)
       RETURNING id::text`,
      [Math.floor(Math.random() * 200)],
    );
    const booking = await database.query<{ id: string }>(
      `INSERT INTO bookings(customer_id, service_id, booking_method, slot_id,
                            booked_total, booked_amount_halalas, currency_code, status)
       VALUES ($1, $2, 'appointment', $3, 275.50, 27550, 'SAR', 'requested')
       RETURNING id::text`,
      [customerId, serviceId, slot[0].id],
    );
    return booking[0].id;
  }

  beforeAll(async () => {
    database = new DatabaseService();
    await database.onModuleInit();
    const fixture = await database.transaction(async (client: PoolClient) => {
      const customer = await client.query<{ id: string }>(
        `INSERT INTO users(auth_identity_id, display_name, email)
         VALUES ($1, 'Payment schema integration', $2) RETURNING id::text`,
        [`local:${randomUUID()}`, `payment-schema-${randomUUID()}@example.test`],
      );
      const testCustomerId = customer.rows[0].id;
      await client.query("INSERT INTO user_roles(user_id, role_code) VALUES ($1, 'customer')", [testCustomerId]);
      const staff = await client.query<{ id: string }>(
        `INSERT INTO users(auth_identity_id, display_name, email)
         VALUES ($1, 'Payment schema integration staff', $2) RETURNING id::text`,
        [`local:${randomUUID()}`, `payment-schema-staff-${randomUUID()}@example.test`],
      );
      const testStaffId = staff.rows[0].id;
      await client.query("INSERT INTO user_roles(user_id, role_code) VALUES ($1, 'staff')", [testStaffId]);
      const service = await client.query<{ id: string }>(
        `INSERT INTO services(name_ar, name_en, booking_method, published, bookable, base_price)
         VALUES (E'\\u0627\\u062e\\u062a\\u0628\\u0627\\u0631', $1, 'appointment', true, true, 275.50)
         RETURNING id::text`,
        [`Payment schema integration ${randomUUID()}`],
      );
      return { customerId: testCustomerId, staffId: testStaffId, serviceId: service.rows[0].id };
    });
    ({ customerId, staffId, serviceId } = fixture);
    bookingId = await createBooking();
    payment = new PaymentService(
      database,
      new FakeProvider('payment-schema-integration-secret-at-least-32-chars'),
      new FakeInvoiceProvider(),
      configuration,
    );
  });

  afterAll(async () => {
    if (database) await database.onModuleDestroy();
  });

  it('runs decline, retry, payment, staff approval, and invoice against PostgreSQL', async () => {
    const first = await payment.startPayment(bookingId, `payment-schema-${randomUUID()}`, customerPrincipal());
    expect(first.holdExpiresAt).toBeInstanceOf(Date);
    const declined = await payment.resolveFakeOutcome(first.paymentAttemptId, 'decline', customerPrincipal());
    expect(declined.paymentStatus).toBe('failed');
    const retry = await payment.startPayment(bookingId, `payment-schema-retry-${randomUUID()}`, customerPrincipal());
    const paid = await payment.resolveFakeOutcome(retry.paymentAttemptId, 'success', customerPrincipal());
    expect(paid.paymentStatus).toBe('paid');
    const approval = await payment.approveClinicBooking(bookingId, {
      userId: staffId, displayName: 'Payment schema integration staff', roles: ['staff'], tokenHash: 's'.repeat(64),
    });
    expect(approval).toMatchObject({ approved: true, status: 'confirmed' });

    const [row] = await database.query<{
      booking_status: string; payment_status: string; payment_hold_expires_at: Date | null;
      reservation_status: string | null; attempt_statuses: string[];
      invoice_test: boolean; invoice_tax: boolean; amount_halalas: string;
    }>(
      `SELECT b.status AS booking_status, b.payment_status, b.payment_hold_expires_at,
              r.status AS reservation_status,
              array_agg(pa.status ORDER BY pa.created_at) AS attempt_statuses,
              bool_or(ir.is_test) AS invoice_test, bool_or(ir.is_tax_invoice) AS invoice_tax,
              max(pa.amount_halalas)::text AS amount_halalas
       FROM bookings b LEFT JOIN appointment_slot_reservations r ON r.booking_id = b.id
       LEFT JOIN payment_attempts pa ON pa.booking_id = b.id
       LEFT JOIN invoice_records ir ON ir.payment_attempt_id = pa.id
       WHERE b.id = $1 GROUP BY b.id, r.status`, [bookingId],
    );
    expect(row).toMatchObject({ booking_status: 'confirmed', payment_status: 'paid',
      payment_hold_expires_at: null, reservation_status: 'confirmed',
      attempt_statuses: ['failed', 'paid'], invoice_test: true, invoice_tax: false, amount_halalas: '27550' });
  });

  it('marks a fake payment lost after restart and allows a safe replacement attempt', async () => {
    const id = await createBooking();
    const secret = 'payment-schema-restart-secret-at-least-32-chars';
    const beforeRestart = new PaymentService(database, new FakeProvider(secret), null, configuration);
    const first = await beforeRestart.startPayment(id, `restart-before-${randomUUID()}`, customerPrincipal());
    const afterRestart = new PaymentService(database, new FakeProvider(secret), null, configuration);
    const status = await afterRestart.getCustomerPayment(id, customerPrincipal());
    expect(status).toMatchObject({ payment_status: 'failed', attempt_status: 'abandoned',
      attempt_failure_code: 'FAKE_PAYMENT_LOST_AFTER_RESTART' });
    const replacement = await afterRestart.startPayment(id, `restart-after-${randomUUID()}`, customerPrincipal());
    expect(replacement.paymentAttemptId).not.toBe(first.paymentAttemptId);
    expect(replacement.paymentStatus).toBe('pending');
    const [rows] = await database.query<{ statuses: string[]; reservation_status: string }>(
      `SELECT array_agg(pa.status ORDER BY pa.created_at) AS statuses,
              max(r.status) AS reservation_status
       FROM payment_attempts pa LEFT JOIN appointment_slot_reservations r ON r.booking_id = pa.booking_id
       WHERE pa.booking_id = $1 GROUP BY pa.booking_id`, [id],
    );
    expect(rows.statuses).toEqual(['abandoned', 'pending']);
    expect(rows.reservation_status).toBe('held');
  });

  it('does not replace a lost fake payment when another booking has taken its slot', async () => {
    const id = await createBooking();
    const [original] = await database.query<{ slot_id: string }>(
      'SELECT slot_id::text FROM bookings WHERE id = $1', [id],
    );
    const secret = 'payment-schema-busy-slot-secret-at-least-32-chars';
    const beforeRestart = new PaymentService(database, new FakeProvider(secret), null, configuration);
    await beforeRestart.startPayment(id, `busy-before-${randomUUID()}`, customerPrincipal());
    const afterRestart = new PaymentService(database, new FakeProvider(secret), null, configuration);
    await afterRestart.getCustomerPayment(id, customerPrincipal());

    const competing = await database.query<{ id: string }>(
      `INSERT INTO bookings(customer_id, service_id, booking_method, slot_id,
                            booked_total, booked_amount_halalas, currency_code, status)
       VALUES ($1, $2, 'appointment', $3, 275.50, 27550, 'SAR', 'requested')
       RETURNING id::text`, [customerId, serviceId, original.slot_id],
    );
    await afterRestart.startPayment(competing[0].id, `busy-claim-${randomUUID()}`, customerPrincipal());
    await expect(
      afterRestart.startPayment(id, `busy-retry-${randomUUID()}`, customerPrincipal()),
    ).rejects.toThrow('Appointment slot is held by another booking.');
    const [count] = await database.query<{ total: number; status: string }>(
      `SELECT count(*)::int AS total, max(status) AS status
       FROM payment_attempts WHERE booking_id = $1`, [id],
    );
    expect(count).toEqual({ total: 1, status: 'abandoned' });
  });

  it('lets staff create an invoice for an already paid booking with no invoice row', async () => {
    const id = await createBooking();
    const provider = new FakeProvider('payment-schema-no-invoice-secret-at-least-32-chars');
    const noInvoice = new PaymentService(database, provider, null, configuration);
    const attempt = await noInvoice.startPayment(id, `no-invoice-${randomUUID()}`, customerPrincipal());
    const event = provider.resolve(attempt.providerReference!, 'success')!;
    await noInvoice.receiveWebhook(event.rawBody, event.signature);
    const [beforeRetry] = await database.query('SELECT id FROM invoice_records WHERE payment_attempt_id = $1', [attempt.paymentAttemptId]);
    expect(beforeRetry).toBeUndefined();

    const withInvoice = new PaymentService(database, provider, new FakeInvoiceProvider(), configuration);
    const invoice = await withInvoice.retryInvoice(id);
    expect(invoice).toMatchObject({ status: 'issued', is_test: true, is_tax_invoice: false });
    const [count] = await database.query<{ total: number }>(
      'SELECT count(*)::int AS total FROM invoice_records WHERE payment_attempt_id = $1', [attempt.paymentAttemptId],
    );
    expect(count.total).toBe(1);
  });

  it('keeps payment paid when invoice fails and lets staff retry the single invoice record', async () => {
    const id = await createBooking();
    const provider = new FakeProvider('payment-schema-invoice-fail-secret-at-least-32-chars');
    const invoiceProvider = new FailOnceInvoiceProvider();
    const service = new PaymentService(database, provider, invoiceProvider, configuration);
    const attempt = await service.startPayment(id, `invoice-fails-${randomUUID()}`, customerPrincipal());
    const event = provider.resolve(attempt.providerReference!, 'success')!;
    const paid = await service.receiveWebhook(event.rawBody, event.signature);
    expect(paid.paymentStatus).toBe('paid');
    const [failed] = await database.query<{ status: string; provider_reference: string | null }>(
      'SELECT status, provider_reference FROM invoice_records WHERE payment_attempt_id = $1', [attempt.paymentAttemptId],
    );
    expect(failed).toEqual({ status: 'failed', provider_reference: null });
    const [booking] = await database.query<{ payment_status: string }>(
      'SELECT payment_status FROM bookings WHERE id = $1', [id],
    );
    expect(booking.payment_status).toBe('paid');
    const retried = await service.retryInvoice(id);
    expect(retried).toMatchObject({ status: 'issued', is_test: true, is_tax_invoice: false });
    const [count] = await database.query<{ total: number }>(
      'SELECT count(*)::int AS total FROM invoice_records WHERE payment_attempt_id = $1', [attempt.paymentAttemptId],
    );
    expect(count.total).toBe(1);
  });
});
