export type ProviderPaymentStatus = 'pending' | 'paid' | 'declined' | 'abandoned';
export type FakeScenario =
  | 'success'
  | 'decline'
  | 'delayed'
  | 'abandoned'
  | 'duplicate-webhook'
  | 'wrong-amount'
  | 'wrong-currency';

export interface CreateProviderPayment {
  merchantReference: string;
  amountHalalas: string;
  currency: 'SAR';
  idempotencyKey: string;
}

export interface ProviderCheckout {
  providerReference: string;
  status: ProviderPaymentStatus;
  checkoutToken: string;
  testMode: boolean;
}

export interface ProviderWebhookEvent {
  eventId: string;
  providerReference: string;
}

export interface ProviderPayment {
  providerReference: string;
  status: ProviderPaymentStatus;
  amountHalalas: string;
  currency: string;
}

export interface SignedProviderEvent {
  rawBody: string;
  signature: string;
  duplicateDelivery?: boolean;
}

export class ProviderPaymentNotFoundError extends Error {
  constructor(providerReference: string) {
    super(`Provider payment ${providerReference} was not found.`);
    this.name = 'ProviderPaymentNotFoundError';
  }
}

export interface PaymentProvider {
  readonly code: string;
  readonly testMode: boolean;
  createPayment(input: CreateProviderPayment): Promise<ProviderCheckout>;
  verifyWebhook(rawBody: string, signature: string): ProviderWebhookEvent;
  getPayment(providerReference: string): Promise<ProviderPayment>;
}

export interface FakePaymentControls {
  resolve(
    providerReference: string,
    scenario: FakeScenario,
  ): SignedProviderEvent | null;
}
