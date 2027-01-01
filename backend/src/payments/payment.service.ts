import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type { SessionPrincipal } from '../auth/auth.types.js';
import {
  INVOICE_PROVIDER,
  PAYMENT_CONFIGURATION,
  PAYMENT_PROVIDER,
  type PaymentConfiguration,
} from './payment-config.js';
import type { InvoiceProvider } from './invoice-provider.js';
import type {
  FakePaymentControls,
  FakeScenario,
  PaymentProvider,
} from './payment-provider.js';
import { ProviderPaymentNotFoundError } from './payment-provider.js';

interface LockedBooking {
  id: string;
  customer_id: string;
  status: string;
  payment_status: string | null;
  booked_amount_halalas: string | null;
  currency_code: string;
  slot_id: string | null;
  clinic_approved_at: Date | null;
  requires_staff_payment_review: boolean;
}

interface AttemptRow {
  id: string;
  booking_id: string;
  provider_code: string;
  provider_reference: string | null;
  amount_halalas: string;
  currency_code: string;
  status: string;
  hold_expires_at: Date | null;
  failure_code: string | null;
}

interface AttemptWithBooking extends AttemptRow {
  booking_status: string;
  booking_payment_status: string | null;
  booking_slot_id: string | null;
  clinic_approved_at: Date | null;
  booked_amount_halalas: string | null;
  booking_currency_code: string;
  requires_staff_payment_review: boolean;
}

export interface WebhookResult {
  duplicate: boolean;
  attemptId: string;
  attemptStatus: string;
  paymentStatus: string | null;
  bookingStatus: string;
  requiresStaffReview: boolean;
}

@Injectable()
export class PaymentService {
  constructor(
    private readonly db: DatabaseService,
    @Inject(PAYMENT_PROVIDER) private readonly provider: PaymentProvider | null,
    @Inject(INVOICE_PROVIDER) private readonly invoiceProvider: InvoiceProvider | null,
    @Inject(PAYMENT_CONFIGURATION)
    private readonly configuration: PaymentConfiguration,
  ) {}

  async startPayment(
    bookingId: string,
    idempotencyKey: string,
    principal: SessionPrincipal,
  ) {
    this.assertId(bookingId, 'bookingId');
    this.assertIdempotencyKey(idempotencyKey);
    const provider = this.requireProvider();
    await this.reconcileLostFakePayment(bookingId, principal, provider);

    const result = await this.db.transaction(async (client) => {
      const bookingRows = await client.query<LockedBooking>(
        `SELECT id::text, customer_id::text, status, payment_status,
                booked_amount_halalas::text, currency_code, slot_id::text,
                clinic_approved_at, requires_staff_payment_review
         FROM bookings
         WHERE id = $1 AND customer_id = $2
         FOR UPDATE`,
        [bookingId, principal.userId],
      );
      const booking = bookingRows.rows[0];
      if (!booking) throw new NotFoundException('Booking not found.');
      if (booking.requires_staff_payment_review) {
        throw new ConflictException('This booking needs clinic review before payment.');
      }
      if (
        this.configuration.rules.timing === 'after_clinic_approval' &&
        !booking.clinic_approved_at
      ) {
        throw new ConflictException('Clinic approval is required before payment.');
      }
      if (!booking.booked_amount_halalas || BigInt(booking.booked_amount_halalas) <= 0n) {
        throw new ConflictException('A confirmed price is not available for this booking.');
      }
      if (booking.payment_status === 'paid') {
        const paidAttempts = await client.query<AttemptRow>(
          `SELECT id::text, booking_id::text, provider_code, provider_reference,
                  amount_halalas::text, currency_code, status, hold_expires_at, failure_code
           FROM payment_attempts WHERE booking_id = $1 AND status IN ('paid', 'paid_review_required')
           ORDER BY created_at DESC LIMIT 1`,
          [booking.id],
        );
        const paidAttempt = paidAttempts.rows[0];
        if (paidAttempt) return { booking, attempt: paidAttempt, created: false };
      }

      await client.query(
        `UPDATE payment_attempts SET status = 'abandoned',
           failure_code = 'PAYMENT_HOLD_EXPIRED', updated_at = now()
         WHERE booking_id = $1 AND status = 'pending'
           AND hold_expires_at IS NOT NULL AND hold_expires_at <= now()`,
        [booking.id],
      );
      await client.query(
        `DELETE FROM appointment_slot_reservations
         WHERE booking_id = $1 AND status = 'held' AND expires_at <= now()`,
        [booking.id],
      );
      await client.query(
        `UPDATE bookings SET payment_status = 'failed', payment_hold_expires_at = NULL
         WHERE id = $1 AND payment_status = 'pending'
           AND payment_hold_expires_at IS NOT NULL AND payment_hold_expires_at <= now()`,
        [booking.id],
      );

      const sameKeyRows = await client.query<AttemptRow>(
        `SELECT id::text, booking_id::text, provider_code, provider_reference,
                amount_halalas::text, currency_code, status, hold_expires_at, failure_code
         FROM payment_attempts WHERE booking_id = $1 AND idempotency_key = $2`,
        [booking.id, idempotencyKey],
      );
      const sameKey = sameKeyRows.rows[0];
      if (sameKey) {
        if (sameKey.provider_code !== provider.code) {
          throw new ConflictException('This payment attempt belongs to a different provider and needs staff review.');
        }
        return { booking, attempt: sameKey, created: false };
      }

      const pendingRows = await client.query<AttemptRow>(
        `SELECT id::text, booking_id::text, provider_code, provider_reference,
                amount_halalas::text, currency_code, status, hold_expires_at, failure_code
         FROM payment_attempts WHERE booking_id = $1 AND status = 'pending'
         ORDER BY created_at DESC LIMIT 1`,
        [booking.id],
      );
      const pending = pendingRows.rows[0];
      if (pending) {
        if (pending.provider_code !== provider.code) {
          throw new ConflictException('This payment attempt belongs to a different provider and needs staff review.');
        }
        return { booking, attempt: pending, created: false };
      }

      const amountHalalas = this.amountForBooking(booking.booked_amount_halalas);
      let holdExpiresAt: Date | null = null;
      if (booking.slot_id) {
        const slot = await client.query<{ id: string }>(
          `SELECT id::text FROM appointment_slots
           WHERE id = $1 AND is_open = true AND starts_at > now()
           FOR UPDATE`,
          [booking.slot_id],
        );
        if (!slot.rowCount) throw new ConflictException('Appointment slot is unavailable.');
        await client.query(
          `DELETE FROM appointment_slot_reservations
           WHERE slot_id = $1 AND status = 'held' AND expires_at <= now()`,
          [booking.slot_id],
        );
        const reservationRows = await client.query<{
          booking_id: string;
          status: string;
        }>(
          `SELECT booking_id::text, status
           FROM appointment_slot_reservations WHERE slot_id = $1 FOR UPDATE`,
          [booking.slot_id],
        );
        const reservation = reservationRows.rows[0];
        if (reservation && reservation.booking_id !== booking.id) {
          throw new ConflictException('Appointment slot is held by another booking.');
        }
        if (!reservation) {
          const holdRows = await client.query<{ expires_at: Date }>(
            `SELECT now() + ($1::int * interval '1 minute') AS expires_at`,
            [this.configuration.rules.holdMinutes],
          );
          holdExpiresAt = holdRows.rows[0].expires_at;
        }
      }

      if (this.configuration.rules.requirement === 'deposit') {
        const deposit = this.configuration.rules.depositAmountHalalas;
        if (!deposit) {
          throw new ServiceUnavailableException(
            'Deposit amount is not configured; payment rules need clinic approval.',
          );
        }
        if (BigInt(deposit) > BigInt(booking.booked_amount_halalas)) {
          throw new ConflictException('Configured deposit exceeds the booked price.');
        }
      }

      const amount =
        this.configuration.rules.requirement === 'deposit'
          ? this.configuration.rules.depositAmountHalalas!
          : amountHalalas;
      const attemptRows = await client.query<AttemptRow>(
        `INSERT INTO payment_attempts(
           booking_id, customer_id, idempotency_key, provider_code,
           amount_halalas, currency_code, status, hold_expires_at
         ) VALUES ($1, $2, $3, $4, $5, 'SAR', 'pending', $6)
         RETURNING id::text, booking_id::text, provider_code, provider_reference,
                   amount_halalas::text, currency_code, status, hold_expires_at, failure_code`,
        [booking.id, principal.userId, idempotencyKey, provider.code, amount, holdExpiresAt],
      );
      const attempt = attemptRows.rows[0];
      if (booking.slot_id && !holdExpiresAt) {
        await client.query(
          `UPDATE appointment_slot_reservations
           SET payment_attempt_id = $2
           WHERE slot_id = $1 AND booking_id = $3 AND status = 'confirmed'`,
          [booking.slot_id, attempt.id, booking.id],
        );
      } else if (booking.slot_id) {
        await client.query(
          `INSERT INTO appointment_slot_reservations(
             slot_id, booking_id, payment_attempt_id, status, expires_at
           ) VALUES ($1, $2, $3, 'held', $4)`,
          [booking.slot_id, booking.id, attempt.id, holdExpiresAt],
        );
      }
      await client.query(
        `UPDATE bookings SET payment_status = 'pending', payment_hold_expires_at = $2
         WHERE id = $1`,
        [booking.id, holdExpiresAt],
      );
      return { booking, attempt, created: true };
    });

    if (result.attempt.status === 'paid' || result.attempt.status === 'paid_review_required') {
      return this.toPaymentResponse(result.attempt, provider.testMode, result.booking.status);
    }
    if (result.attempt.status !== 'pending') {
      return this.toPaymentResponse(result.attempt, provider.testMode, result.booking.status);
    }

    try {
      const session = await provider.createPayment({
        merchantReference: result.attempt.id,
        amountHalalas: result.attempt.amount_halalas,
        currency: 'SAR',
        idempotencyKey: `payment-attempt-${result.attempt.id}`,
      });
      await this.db.query(
        `UPDATE payment_attempts SET provider_reference = $2, updated_at = now()
         WHERE id = $1 AND provider_reference IS NULL`,
        [result.attempt.id, session.providerReference],
      );
      return {
        ...this.toPaymentResponse(result.attempt, session.testMode, result.booking.status),
        providerReference: session.providerReference,
        checkoutToken: session.checkoutToken,
      };
    } catch {
      await this.failAttempt(result.attempt.id, 'PROVIDER_CREATE_FAILED');
      throw new ServiceUnavailableException('Payment provider could not start the test payment.');
    }
  }

  async handleVerifiedWebhook(
    providerEvent: { eventId: string; providerReference: string },
  ): Promise<WebhookResult> {
    const provider = this.requireProvider();
    const [attempt] = await this.db.query<AttemptRow>(
      `SELECT id::text, booking_id::text, provider_code, provider_reference,
              amount_halalas::text, currency_code, status, hold_expires_at, failure_code
       FROM payment_attempts
       WHERE provider_code = $1 AND provider_reference = $2`,
      [provider.code, providerEvent.providerReference],
    );
    if (!attempt) throw new NotFoundException('Payment attempt not found.');

    // Verify against the provider's server-side payment record; webhook and browser fields are not authoritative.
    const verified = await provider.getPayment(providerEvent.providerReference);
    const amountMatches = verified.amountHalalas === attempt.amount_halalas;
    const currencyMatches =
      verified.currency === attempt.currency_code && attempt.currency_code === 'SAR';
    const result = await this.db.transaction(async (client) => {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO payment_webhook_events(provider_code, event_id, payment_attempt_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (provider_code, event_id) DO NOTHING
         RETURNING id::text`,
        [provider.code, providerEvent.eventId, attempt.id],
      );
      if (!inserted.rowCount) {
        const currentRows = await client.query<AttemptWithBooking>(
          `${this.attemptWithBookingSql()} WHERE pa.id = $1`,
          [attempt.id],
        );
        const current = currentRows.rows[0];
        if (!current) throw new NotFoundException('Payment attempt not found.');
        return this.webhookResult(current, true);
      }

      const currentRows = await client.query<AttemptWithBooking>(
        `${this.attemptWithBookingSql()} WHERE pa.id = $1 FOR UPDATE OF pa, b`,
        [attempt.id],
      );
      const current = currentRows.rows[0];
      if (!current) throw new NotFoundException('Payment attempt not found.');

      if (
        !amountMatches ||
        !currencyMatches ||
        current.booked_amount_halalas === null ||
        current.booking_currency_code !== 'SAR'
      ) {
        await client.query(
          `UPDATE payment_attempts SET status = 'verification_failed',
             failure_code = 'AMOUNT_OR_CURRENCY_MISMATCH', updated_at = now()
           WHERE id = $1`,
          [current.id],
        );
        await client.query(
          `UPDATE bookings SET payment_status = 'failed',
             requires_staff_payment_review = true, payment_hold_expires_at = NULL
           WHERE id = $1`,
          [current.booking_id],
        );
        await this.releaseHeldSlot(client, current.id);
        await client.query(
          `UPDATE payment_webhook_events SET processed_at = now(), outcome = 'verification_failed'
           WHERE provider_code = $1 AND event_id = $2`,
          [provider.code, providerEvent.eventId],
        );
        return this.webhookResult(
          { ...current, status: 'verification_failed', booking_payment_status: 'failed', requires_staff_payment_review: true },
          false,
        );
      }

      if (verified.status === 'pending') {
        await client.query(
          `UPDATE payment_webhook_events SET processed_at = now(), outcome = 'processed'
           WHERE provider_code = $1 AND event_id = $2`,
          [provider.code, providerEvent.eventId],
        );
        return this.webhookResult(current, false);
      }

      if (verified.status === 'declined' || verified.status === 'abandoned') {
        await client.query(
          `UPDATE payment_attempts SET status = $2, updated_at = now()
           WHERE id = $1 AND status = 'pending'`,
          [current.id, verified.status === 'declined' ? 'failed' : 'abandoned'],
        );
        await client.query(
          `UPDATE bookings SET payment_status = 'failed', payment_hold_expires_at = NULL
           WHERE id = $1 AND payment_status <> 'paid'`,
          [current.booking_id],
        );
        await this.releaseHeldSlot(client, current.id);
        await client.query(
          `UPDATE payment_webhook_events SET processed_at = now(), outcome = 'processed'
           WHERE provider_code = $1 AND event_id = $2`,
          [provider.code, providerEvent.eventId],
        );
        return this.webhookResult(
          { ...current, status: verified.status === 'declined' ? 'failed' : 'abandoned', booking_payment_status: 'failed' },
          false,
        );
      }

      const late = await this.isLatePaidSlot(client, current);
      const attemptStatus = late ? 'paid_review_required' : 'paid';
      await client.query(
        `UPDATE payment_attempts SET status = $2, updated_at = now()
         WHERE id = $1 AND status IN ('pending', 'failed', 'abandoned')`,
        [current.id, attemptStatus],
      );
      await client.query(
        `UPDATE bookings
         SET payment_status = 'paid', payment_hold_expires_at = NULL,
             requires_staff_payment_review = requires_staff_payment_review OR $2
         WHERE id = $1`,
        [current.booking_id, late],
      );
      if (late) {
        await this.releaseHeldSlot(client, current.id);
      } else {
        await client.query(
          `UPDATE appointment_slot_reservations
           SET status = 'confirmed', payment_attempt_id = $2, expires_at = NULL
           WHERE booking_id = $1 AND slot_id = $3`,
          [current.booking_id, current.id, current.booking_slot_id],
        );
        await this.confirmIfApproved(client, current);
      }
      await client.query(
        `UPDATE payment_webhook_events SET processed_at = now(), outcome = $3
         WHERE provider_code = $1 AND event_id = $2`,
        [provider.code, providerEvent.eventId, late ? 'late_payment' : 'processed'],
      );
      const updatedRows = await client.query<AttemptWithBooking>(
        `${this.attemptWithBookingSql()} WHERE pa.id = $1`,
        [current.id],
      );
      const updated = updatedRows.rows[0];
      return this.webhookResult(updated ?? { ...current, status: attemptStatus, booking_payment_status: 'paid', requires_staff_payment_review: current.requires_staff_payment_review || late }, false);
    });

    if (result.paymentStatus === 'paid') {
      await this.createInvoice(attempt);
    }
    return result;
  }

  async receiveWebhook(rawBody: string, signature: string) {
    const provider = this.requireProvider();
    const event = provider.verifyWebhook(rawBody, signature);
    return this.handleVerifiedWebhook(event);
  }

  async resolveFakeOutcome(
    attemptId: string,
    scenario: FakeScenario,
    principal: SessionPrincipal,
  ) {
    if (process.env.NODE_ENV === 'production') {
      throw new NotFoundException();
    }
    this.assertId(attemptId, 'attemptId');
    const provider = this.requireProvider();
    if (!('resolve' in provider) || typeof (provider as Partial<FakePaymentControls>).resolve !== 'function') {
      throw new ServiceUnavailableException('Fake payment outcomes are not enabled.');
    }
    const [attempt] = await this.db.query<AttemptRow>(
      `SELECT pa.id::text, pa.booking_id::text, pa.provider_code,
              pa.provider_reference, pa.amount_halalas::text, pa.currency_code,
              pa.status, pa.hold_expires_at, pa.failure_code
       FROM payment_attempts pa JOIN bookings b ON b.id = pa.booking_id
       WHERE pa.id = $1 AND b.customer_id = $2`,
      [attemptId, principal.userId],
    );
    if (!attempt) throw new NotFoundException('Payment attempt not found.');
    if (!attempt.provider_reference) {
      throw new ConflictException('Payment provider session is still starting.');
    }
    const fake = provider as PaymentProvider & FakePaymentControls;
    const event = fake.resolve(attempt.provider_reference, scenario);
    if (!event) return { status: 'pending', delayed: true };
    const parsed = provider.verifyWebhook(event.rawBody, event.signature);
    const result = await this.handleVerifiedWebhook(parsed);
    if (event.duplicateDelivery) await this.handleVerifiedWebhook(parsed);
    return result;
  }

  async getCustomerPayment(bookingId: string, principal: SessionPrincipal) {
    this.assertId(bookingId, 'bookingId');
    if (this.provider) {
      await this.reconcileLostFakePayment(bookingId, principal, this.provider);
    }
    const [row] = await this.db.query(
      `SELECT b.id::text AS booking_id, b.status AS booking_status,
              s.name_ar AS service_name_ar, s.name_en AS service_name_en,
              b.payment_status, b.booked_amount_halalas::text AS amount_halalas,
              b.currency_code, b.requires_staff_payment_review,
              pa.id::text AS payment_attempt_id, pa.status AS attempt_status,
              pa.failure_code AS attempt_failure_code,
              pa.provider_code = 'fake' AS test_mode,
              pa.provider_code, pa.hold_expires_at,
              ir.status AS invoice_status,
              ir.label AS invoice_label, ir.provider_reference AS invoice_reference,
              ir.is_test AS invoice_is_test, ir.is_tax_invoice
       FROM bookings b
       LEFT JOIN LATERAL (
         SELECT * FROM payment_attempts
         WHERE booking_id = b.id ORDER BY created_at DESC LIMIT 1
       ) pa ON true
       LEFT JOIN invoice_records ir ON ir.payment_attempt_id = pa.id
       JOIN services s ON s.id = b.service_id
       WHERE b.id = $1 AND b.customer_id = $2`,
      [bookingId, principal.userId],
    );
    if (!row) throw new NotFoundException('Booking not found.');
    return row;
  }

  async retryInvoice(bookingId: string) {
    this.assertId(bookingId, 'bookingId');
    if (!this.invoiceProvider) {
      throw new ServiceUnavailableException('Invoice issuance is not configured.');
    }
    const [attempt] = await this.db.query<AttemptRow>(
      `SELECT pa.id::text, pa.booking_id::text, pa.provider_code,
              pa.provider_reference, pa.amount_halalas::text, pa.currency_code,
              pa.status, pa.hold_expires_at, pa.failure_code
       FROM payment_attempts pa JOIN bookings b ON b.id = pa.booking_id
       WHERE b.id = $1 AND b.payment_status = 'paid'
         AND pa.status IN ('paid', 'paid_review_required')
       ORDER BY pa.created_at DESC LIMIT 1`,
      [bookingId],
    );
    if (!attempt) throw new ConflictException('No verified paid attempt is available for invoicing.');
    await this.createInvoice(attempt);
    const [invoice] = await this.db.query(
      `SELECT status, provider_reference, label, is_test, is_tax_invoice
       FROM invoice_records WHERE payment_attempt_id = $1`,
      [attempt.id],
    );
    return invoice ?? { status: 'failed', provider_reference: null, label: null };
  }

  async approveClinicBooking(bookingId: string, staff: SessionPrincipal) {
    this.assertId(bookingId, 'bookingId');
    return this.db.transaction(async (client) => {
      const bookingRows = await client.query<LockedBooking>(
        `SELECT id::text, customer_id::text, status, payment_status,
                booked_amount_halalas::text, currency_code, slot_id::text,
                clinic_approved_at, requires_staff_payment_review
         FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId],
      );
      const booking = bookingRows.rows[0];
      if (!booking) throw new NotFoundException('Booking not found.');
      if (booking.requires_staff_payment_review) {
        throw new ConflictException('Payment requires review before clinic approval.');
      }
      await client.query(
        `UPDATE bookings SET clinic_approved_at = COALESCE(clinic_approved_at, now())
         WHERE id = $1`,
        [bookingId],
      );
      if (booking.payment_status === 'paid' && booking.status === 'requested') {
        await this.confirmBooking(client, booking.id, booking.status, staff.userId);
      }
      return { bookingId, approved: true, status: booking.payment_status === 'paid' ? 'confirmed' : booking.status };
    });
  }

  private async createInvoice(attempt: AttemptRow) {
    if (!this.invoiceProvider) return;
    const provider = this.invoiceProvider;
    if (!attempt.provider_reference) {
      await this.db.query(
        `INSERT INTO invoice_records(
           booking_id, payment_attempt_id, provider_code, provider_reference,
           label, is_test, is_tax_invoice, status
         ) VALUES ($1, $2, $3, NULL, 'Payment reference is missing', $4, false, 'failed')
         ON CONFLICT (payment_attempt_id) DO UPDATE SET
           provider_reference = NULL, label = EXCLUDED.label,
           is_test = EXCLUDED.is_test, is_tax_invoice = false, status = 'failed'
         WHERE invoice_records.status <> 'issued'`,
        [attempt.booking_id, attempt.id, provider.code, provider.testMode],
      );
      return;
    }
    const shouldIssue = await this.db.transaction(async (client) => {
      await client.query(
        `INSERT INTO invoice_records(
           booking_id, payment_attempt_id, provider_code, provider_reference,
           label, is_test, is_tax_invoice, status
         ) VALUES ($1, $2, $3, NULL, 'Invoice issuance requested', $4, false, 'requested')
         ON CONFLICT (payment_attempt_id) DO NOTHING`,
        [attempt.booking_id, attempt.id, provider.code, provider.testMode],
      );
      const rows = await client.query<{ status: string }>(
        'SELECT status FROM invoice_records WHERE payment_attempt_id = $1 FOR UPDATE',
        [attempt.id],
      );
      if (rows.rows[0]?.status === 'issued') return false;
      await client.query(
        `UPDATE invoice_records SET provider_code = $2, provider_reference = NULL,
           label = 'Invoice issuance requested', is_test = $3,
           is_tax_invoice = false, status = 'requested'
         WHERE payment_attempt_id = $1`,
        [attempt.id, provider.code, provider.testMode],
      );
      return true;
    });
    if (!shouldIssue) return;

    try {
      const invoice = await provider.issueInvoice({
        bookingId: attempt.booking_id,
        paymentReference: attempt.provider_reference,
        amountHalalas: attempt.amount_halalas,
        currency: 'SAR',
        idempotencyKey: `invoice-payment-attempt-${attempt.id}`,
      });
      await this.db.query(
        `UPDATE invoice_records SET provider_reference = $2, label = $3,
           is_test = $4, is_tax_invoice = $5, status = 'issued'
         WHERE payment_attempt_id = $1`,
        [attempt.id, invoice.providerReference, invoice.label, invoice.testMode, invoice.isTaxInvoice],
      );
    } catch {
      await this.db.query(
        `UPDATE invoice_records SET provider_reference = NULL,
           label = 'Invoice issuance failed', is_test = $2,
           is_tax_invoice = false, status = 'failed'
         WHERE payment_attempt_id = $1 AND status <> 'issued'`,
        [attempt.id, provider.testMode],
      );
    }
  }

  private async reconcileLostFakePayment(
    bookingId: string,
    principal: SessionPrincipal,
    provider: PaymentProvider,
  ) {
    if (provider.code !== 'fake') return;
    const [attempt] = await this.db.query<AttemptRow>(
      `SELECT pa.id::text, pa.booking_id::text, pa.provider_code,
              pa.provider_reference, pa.amount_halalas::text, pa.currency_code,
              pa.status, pa.hold_expires_at, pa.failure_code
       FROM payment_attempts pa JOIN bookings b ON b.id = pa.booking_id
       WHERE b.id = $1 AND b.customer_id = $2
         AND pa.status = 'pending' AND pa.provider_code = $3
       ORDER BY pa.created_at DESC LIMIT 1`,
      [bookingId, principal.userId, provider.code],
    );
    if (!attempt) return;
    if (attempt.provider_reference) {
      try {
        await provider.getPayment(attempt.provider_reference);
        return;
      } catch (error) {
        if (!(error instanceof ProviderPaymentNotFoundError)) {
          throw new ServiceUnavailableException(
            'The test payment status is unavailable. No replacement payment was started; check again later.',
          );
        }
      }
    }

    await this.db.transaction(async (client) => {
      const currentRows = await client.query<{ id: string; status: string }>(
        `SELECT pa.id::text, pa.status FROM payment_attempts pa
         JOIN bookings b ON b.id = pa.booking_id
         WHERE pa.id = $1 AND b.customer_id = $2 FOR UPDATE OF pa, b`,
        [attempt.id, principal.userId],
      );
      const current = currentRows.rows[0];
      if (!current || current.status !== 'pending') return;
      await client.query(
        `UPDATE payment_attempts SET status = 'abandoned',
           failure_code = 'FAKE_PAYMENT_LOST_AFTER_RESTART', updated_at = now()
         WHERE id = $1 AND status = 'pending'`,
        [attempt.id],
      );
      await client.query(
        `UPDATE bookings SET payment_status = 'failed', payment_hold_expires_at = NULL
         WHERE id = $1 AND payment_status = 'pending'`,
        [bookingId],
      );
      await this.releaseHeldSlot(client, attempt.id);
    });
  }

  private async confirmIfApproved(client: PoolClient, attempt: AttemptWithBooking) {
    if (attempt.clinic_approved_at && attempt.booking_status === 'requested') {
      await this.confirmBooking(client, attempt.booking_id, attempt.booking_status, null);
    }
  }

  private async confirmBooking(
    client: PoolClient,
    bookingId: string,
    fromStatus: string,
    actorId: string | null,
  ) {
    await client.query(
      `UPDATE bookings SET status = 'confirmed' WHERE id = $1 AND status = $2`,
      [bookingId, fromStatus],
    );
    await client.query(
      `INSERT INTO booking_status_history(booking_id, actor_id, actor_kind, from_status, to_status)
       VALUES ($1, $2, $3, $4, 'confirmed')`,
      [bookingId, actorId, actorId ? 'user' : 'payment_provider', fromStatus],
    );
  }

  private async isLatePaidSlot(client: PoolClient, attempt: AttemptWithBooking) {
    if (!attempt.booking_slot_id) return false;
    const reservationRows = await client.query<{ status: string; expires_at: Date | null }>(
      `SELECT status, expires_at FROM appointment_slot_reservations
       WHERE slot_id = $1 AND booking_id = $2 FOR UPDATE`,
      [attempt.booking_slot_id, attempt.booking_id],
    );
    const reservation = reservationRows.rows[0];
    if (!reservation) return true;
    if (reservation.status === 'confirmed') return false;
    if (!reservation.expires_at) return true;
    const activeRows = await client.query<{ active: boolean }>(
      'SELECT $1::timestamptz > now() AS active',
      [reservation.expires_at],
    );
    const active = activeRows.rows[0];
    return !active?.active;
  }

  private async releaseHeldSlot(client: PoolClient, attemptId: string) {
    await client.query(
      `DELETE FROM appointment_slot_reservations
       WHERE payment_attempt_id = $1 AND status = 'held'`,
      [attemptId],
    );
  }

  private async failAttempt(attemptId: string, code: string) {
    await this.db.transaction(async (client) => {
      await client.query(
        `UPDATE payment_attempts SET status = 'failed', failure_code = $2, updated_at = now()
         WHERE id = $1 AND status = 'pending'`,
        [attemptId, code],
      );
      await client.query(
        `UPDATE bookings b SET payment_status = 'failed', payment_hold_expires_at = NULL
         FROM payment_attempts pa WHERE pa.id = $1 AND b.id = pa.booking_id`,
        [attemptId],
      );
      await this.releaseHeldSlot(client, attemptId);
    });
  }

  private amountForBooking(amount: string): string {
    if (!/^\d+$/u.test(amount)) throw new ConflictException('Booked amount is invalid.');
    return amount;
  }

  private toPaymentResponse(attempt: AttemptRow, testMode: boolean, bookingStatus: string) {
    return {
      paymentAttemptId: attempt.id,
      paymentStatus: attempt.status,
      bookingStatus,
      amountHalalas: attempt.amount_halalas,
      currency: attempt.currency_code,
      holdExpiresAt: attempt.hold_expires_at,
      testMode,
      providerReference: attempt.provider_reference,
    };
  }

  private webhookResult(attempt: AttemptWithBooking, duplicate: boolean): WebhookResult {
    return {
      duplicate,
      attemptId: attempt.id,
      attemptStatus: attempt.status,
      paymentStatus: attempt.booking_payment_status,
      bookingStatus: attempt.booking_status,
      requiresStaffReview: attempt.requires_staff_payment_review,
    };
  }

  private attemptWithBookingSql() {
    return `SELECT pa.id::text, pa.booking_id::text, pa.provider_code,
                   pa.provider_reference, pa.amount_halalas::text, pa.currency_code,
                   pa.status, pa.hold_expires_at, pa.failure_code,
                   b.status AS booking_status, b.payment_status AS booking_payment_status,
                   b.slot_id::text AS booking_slot_id, b.clinic_approved_at,
                   b.booked_amount_halalas::text, b.currency_code AS booking_currency_code,
                   b.requires_staff_payment_review
            FROM payment_attempts pa JOIN bookings b ON b.id = pa.booking_id`;
  }

  private requireProvider(): PaymentProvider {
    if (!this.provider) {
      throw new ServiceUnavailableException('Online payments are not configured.');
    }
    return this.provider;
  }

  private assertId(value: string, field: string) {
    if (!/^[1-9]\d{0,18}$/u.test(value) || BigInt(value) > 9223372036854775807n) {
      throw new NotFoundException(`${field} not found.`);
    }
  }

  private assertIdempotencyKey(value: string) {
    if (typeof value !== 'string' || value.length < 8 || value.length > 120) {
      throw new ConflictException('A valid idempotency key is required.');
    }
  }
}
