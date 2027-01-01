import { createHash } from 'node:crypto';

export interface CreateInvoiceInput {
  bookingId: string;
  paymentReference: string;
  amountHalalas: string;
  currency: 'SAR';
  idempotencyKey: string;
}
export interface ProviderInvoice {
  providerReference: string;
  label: string;
  testMode: boolean;
  isTaxInvoice: boolean;
}

export interface InvoiceProvider {
  readonly code: string;
  readonly testMode: boolean;
  issueInvoice(input: CreateInvoiceInput): Promise<ProviderInvoice>;
}

export class FakeInvoiceProvider implements InvoiceProvider {
  readonly code = 'fake-invoice';
  readonly testMode = true;
  private readonly invoices = new Map<string, ProviderInvoice>();

  constructor() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FakeInvoiceProvider cannot be enabled in production.');
    }
  }

  async issueInvoice(input: CreateInvoiceInput): Promise<ProviderInvoice> {
    const existing = this.invoices.get(input.idempotencyKey);
    if (existing) return { ...existing };
    const invoice: ProviderInvoice = {
      providerReference: `fake-invoice-${createHash('sha256').update(input.idempotencyKey).digest('hex')}`,
      label: 'TEST INVOICE — NOT A TAX INVOICE',
      testMode: true,
      isTaxInvoice: false,
    };
    this.invoices.set(input.idempotencyKey, invoice);
    return { ...invoice };
  }
}

\n