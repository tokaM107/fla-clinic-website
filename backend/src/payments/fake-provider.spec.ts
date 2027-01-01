import { FakeInvoiceProvider } from './invoice-provider.js';
import { FakeProvider } from './fake-provider.js';

const secret = 'test-webhook-secret-that-is-at-least-32-characters';
const request = {
  merchantReference: 'payment-attempt-1',
  amountHalalas: '125050',
  currency: 'SAR' as const,
  idempotencyKey: 'payment-attempt-1',
};

describe('FakeProvider', () => {
  it('deduplicates payment creation with a stable server idempotency key', async () => {
    const provider = new FakeProvider(secret);
    const [first, repeated] = await Promise.all([
      provider.createPayment(request),
      provider.createPayment(request),
    ]);
    expect(first.providerReference).toBe(repeated.providerReference);
    expect(first.checkoutToken).toBe(repeated.checkoutToken);
    expect(first.testMode).toBe(true);
  });

  it('keeps fake payment, webhook event, and invoice references unique across provider restarts', async () => {
    const firstProvider = new FakeProvider(secret);
    const secondProvider = new FakeProvider(secret);
    const first = await firstProvider.createPayment(request);
    const second = await secondProvider.createPayment(request);
    const firstEvent = firstProvider.resolve(first.providerReference, 'success')!;
    const secondEvent = secondProvider.resolve(second.providerReference, 'success')!;
    const firstInvoiceProvider = new FakeInvoiceProvider();
    const secondInvoiceProvider = new FakeInvoiceProvider();
    const invoiceInput = {
      bookingId: '42', paymentReference: first.providerReference,
      amountHalalas: '125050', currency: 'SAR' as const, idempotencyKey: 'invoice-restart-check',
    };
    const [firstInvoice, secondInvoice] = await Promise.all([
      firstInvoiceProvider.issueInvoice(invoiceInput),
      secondInvoiceProvider.issueInvoice(invoiceInput),
    ]);
    const distinctInvoice = await secondInvoiceProvider.issueInvoice({
      ...invoiceInput, idempotencyKey: 'invoice-restart-check-other-attempt',
    });

    expect(second.providerReference).not.toBe(first.providerReference);
    expect(secondProvider.verifyWebhook(secondEvent.rawBody, secondEvent.signature).eventId)
      .not.toBe(firstProvider.verifyWebhook(firstEvent.rawBody, firstEvent.signature).eventId);
    expect(secondInvoice.providerReference).toBe(firstInvoice.providerReference);
    expect(distinctInvoice.providerReference).not.toBe(firstInvoice.providerReference);
  });

  it.each([
    ['success', 'paid'],
    ['decline', 'declined'],
    ['abandoned', 'abandoned'],
  ] as const)('simulates %s and signs its callback', async (scenario, expected) => {
    const provider = new FakeProvider(secret);
    const payment = await provider.createPayment(request);
    const event = provider.resolve(payment.providerReference, scenario);
    expect(event).not.toBeNull();
    const verifiedEvent = provider.verifyWebhook(event!.rawBody, event!.signature);
    expect(verifiedEvent.providerReference).toBe(payment.providerReference);
    await expect(provider.getPayment(payment.providerReference)).resolves.toMatchObject({
      status: expected,
    });
  });

  it('leaves delayed payments pending until a later callback is requested', async () => {
    const provider = new FakeProvider(secret);
    const payment = await provider.createPayment(request);
    expect(provider.resolve(payment.providerReference, 'delayed')).toBeNull();
    await expect(provider.getPayment(payment.providerReference)).resolves.toMatchObject({
      status: 'pending',
    });
    expect(provider.resolve(payment.providerReference, 'success')).not.toBeNull();
  });

  it('allows a fresh provider attempt after a declined attempt', async () => {
    const provider = new FakeProvider(secret);
    const first = await provider.createPayment(request);
    provider.resolve(first.providerReference, 'decline');
    const retry = await provider.createPayment({
      ...request,
      merchantReference: 'payment-attempt-2',
      idempotencyKey: 'payment-attempt-2',
    });

    expect(retry.providerReference).not.toBe(first.providerReference);
    expect(retry.status).toBe('pending');
  });

  it('marks duplicate webhook deliveries for the caller to deliver twice', async () => {
    const provider = new FakeProvider(secret);
    const payment = await provider.createPayment(request);
    const event = provider.resolve(payment.providerReference, 'duplicate-webhook');
    expect(event?.duplicateDelivery).toBe(true);
    expect(provider.verifyWebhook(event!.rawBody, event!.signature).eventId).toBeTruthy();
  });

  it('can simulate an authenticated callback with the wrong amount or currency', async () => {
    const provider = new FakeProvider(secret);
    const amountPayment = await provider.createPayment(request);
    provider.resolve(amountPayment.providerReference, 'wrong-amount');
    await expect(provider.getPayment(amountPayment.providerReference)).resolves.toMatchObject({
      amountHalalas: '125051',
      currency: 'SAR',
      status: 'paid',
    });

    const currencyPayment = await provider.createPayment({
      ...request,
      merchantReference: 'payment-attempt-2',
      idempotencyKey: 'payment-attempt-2',
    });
    provider.resolve(currencyPayment.providerReference, 'wrong-currency');
    await expect(provider.getPayment(currencyPayment.providerReference)).resolves.toMatchObject({
      amountHalalas: '125050',
      currency: 'USD',
      status: 'paid',
    });
  });

  it('rejects unsigned or modified webhook data', async () => {
    const provider = new FakeProvider(secret);
    const payment = await provider.createPayment(request);
    const event = provider.resolve(payment.providerReference, 'success')!;
    expect(() => provider.verifyWebhook(event.rawBody, '00'.repeat(32))).toThrow(
      'Invalid fake webhook signature.',
    );
    expect(() =>
      provider.verifyWebhook(event.rawBody.replace('fake_', 'forged_'), event.signature),
    ).toThrow('Invalid fake webhook signature.');
  });
});

it('labels simulated invoices and never calls them tax invoices', async () => {
  const provider = new FakeInvoiceProvider();
  const invoice = await provider.issueInvoice({
    bookingId: '42',
    paymentReference: 'fake-payment-1',
    amountHalalas: '125050',
    currency: 'SAR',
    idempotencyKey: 'invoice-attempt-1',
  });
  expect(invoice).toMatchObject({
    label: 'TEST INVOICE — NOT A TAX INVOICE',
    testMode: true,
    isTaxInvoice: false,
  });
});
