import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type {
  CreateProviderPayment,
  FakePaymentControls,
  FakeScenario,
  PaymentProvider,
  ProviderCheckout,
  ProviderPayment,
  ProviderWebhookEvent,
  SignedProviderEvent,
} from './payment-provider.js';
import { ProviderPaymentNotFoundError } from './payment-provider.js';

interface FakePaymentRecord extends ProviderPayment {
  merchantReference: string;
  checkoutToken: string;
}

export class FakeProvider implements PaymentProvider, FakePaymentControls {
  readonly code = 'fake';
  readonly testMode = true;
  private readonly payments = new Map<string, FakePaymentRecord>();
  private readonly paymentByKey = new Map<string, string>();

  constructor(private readonly webhookSecret: string) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FakeProvider cannot be enabled in production.');
    }
    if (webhookSecret.length < 32) {
      throw new Error('FakeProvider webhook secret must be at least 32 characters.');
    }
  }

  async createPayment(input: CreateProviderPayment): Promise<ProviderCheckout> {
    const key = `${input.merchantReference}:${input.idempotencyKey}`;
    const existingReference = this.paymentByKey.get(key);
    if (existingReference) {
      const existing = this.payments.get(existingReference)!;
      this.assertSameTerms(existing, input);
      return this.toCheckout(existing);
    }

    const providerReference = `fake_${randomBytes(16).toString('hex')}`;
    const payment: FakePaymentRecord = {
      providerReference,
      merchantReference: input.merchantReference,
      amountHalalas: input.amountHalalas,
      currency: input.currency,
      status: 'pending',
      checkoutToken: randomBytes(24).toString('hex'),
    };
    this.payments.set(providerReference, payment);
    this.paymentByKey.set(key, providerReference);
    return this.toCheckout(payment);
  }

  verifyWebhook(rawBody: string, signature: string): ProviderWebhookEvent {
    const expected = Buffer.from(this.sign(rawBody), 'hex');
    let received: Buffer;
    try {
      received = Buffer.from(signature, 'hex');
    } catch {
      throw new Error('Invalid fake webhook signature.');
    }
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      throw new Error('Invalid fake webhook signature.');
    }

    let value: unknown;
    try {
      value = JSON.parse(rawBody);
    } catch {
      throw new Error('Invalid fake webhook body.');
    }
    if (
      !value ||
      typeof value !== 'object' ||
      !('eventId' in value) ||
      typeof value.eventId !== 'string' ||
      !value.eventId ||
      !('providerReference' in value) ||
      typeof value.providerReference !== 'string' ||
      !value.providerReference
    ) {
      throw new Error('Invalid fake webhook body.');
    }
    return { eventId: value.eventId, providerReference: value.providerReference };
  }

  async getPayment(providerReference: string): Promise<ProviderPayment> {
    const payment = this.payments.get(providerReference);
    if (!payment) throw new ProviderPaymentNotFoundError(providerReference);
    return {
      providerReference: payment.providerReference,
      status: payment.status,
      amountHalalas: payment.amountHalalas,
      currency: payment.currency,
    };
  }

  resolve(providerReference: string, scenario: FakeScenario): SignedProviderEvent | null {
    const payment = this.payments.get(providerReference);
    if (!payment) throw new Error('Fake payment was not found.');
    if (scenario === 'delayed') return null;
    payment.status =
      scenario === 'success' || scenario === 'duplicate-webhook'
        || scenario === 'wrong-amount' || scenario === 'wrong-currency'
        ? 'paid'
        : scenario === 'decline'
          ? 'declined'
          : 'abandoned';
    if (scenario === 'wrong-amount') {
      payment.amountHalalas = (BigInt(payment.amountHalalas) + 1n).toString();
    }
    if (scenario === 'wrong-currency') payment.currency = 'USD';
    const rawBody = JSON.stringify({
      eventId: `fake-event-${randomBytes(16).toString('hex')}`,
      providerReference,
    });
    return {
      rawBody,
      signature: this.sign(rawBody),
      duplicateDelivery: scenario === 'duplicate-webhook',
    };
  }

  private sign(rawBody: string): string {
    return createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
  }

  private assertSameTerms(
    payment: FakePaymentRecord,
    input: CreateProviderPayment,
  ): void {
    if (
      payment.amountHalalas !== input.amountHalalas ||
      payment.currency !== input.currency
    ) {
      throw new Error('Fake payment idempotency key was reused with different terms.');
    }
  }

  private toCheckout(payment: FakePaymentRecord): ProviderCheckout {
    return {
      providerReference: payment.providerReference,
      status: payment.status,
      checkoutToken: payment.checkoutToken,
      testMode: true,
    };
  }
}
