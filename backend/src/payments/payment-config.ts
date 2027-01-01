import { FakeProvider } from './fake-provider.js';
import { FakeInvoiceProvider } from './invoice-provider.js';
import type { InvoiceProvider } from './invoice-provider.js';
import type { PaymentProvider } from './payment-provider.js';

export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');
export const INVOICE_PROVIDER = Symbol('INVOICE_PROVIDER');
export const PAYMENT_CONFIGURATION = Symbol('PAYMENT_CONFIGURATION');

export interface PaymentRules {
  requirement: 'full' | 'deposit';
  depositAmountHalalas: string | null;
  timing: 'before_clinic_approval' | 'after_clinic_approval';
  holdMinutes: number;
  methods: string[];
  vatTreatment: 'unconfigured' | 'included' | 'added';
}

export interface PaymentConfiguration {
  provider: 'fake' | 'disabled';
  invoiceProvider: 'fake' | 'disabled';
  rules: PaymentRules;
}

export function readPaymentConfiguration(
  env: NodeJS.ProcessEnv = process.env,
): PaymentConfiguration {
  const production = env.NODE_ENV === 'production';
  const providerValue = env.PAYMENT_PROVIDER ?? (production ? 'disabled' : 'fake');
  const invoiceValue = env.INVOICE_PROVIDER ?? (production ? 'disabled' : 'fake');

  if (production && providerValue === 'fake') {
    throw new Error('PAYMENT_PROVIDER=fake is forbidden in production.');
  }
  if (production && invoiceValue === 'fake') {
    throw new Error('INVOICE_PROVIDER=fake is forbidden in production.');
  }
  if (providerValue !== 'fake' && providerValue !== 'disabled') {
    throw new Error(`Unsupported PAYMENT_PROVIDER: ${providerValue}`);
  }
  if (invoiceValue !== 'fake' && invoiceValue !== 'disabled') {
    throw new Error(`Unsupported INVOICE_PROVIDER: ${invoiceValue}`);
  }

  const holdMinutes = Number(env.PAYMENT_HOLD_MINUTES ?? '10');
  if (!Number.isSafeInteger(holdMinutes) || holdMinutes < 1 || holdMinutes > 120) {
    throw new Error('PAYMENT_HOLD_MINUTES must be an integer from 1 to 120.');
  }
  const requirement = env.PAYMENT_REQUIREMENT ?? 'full';
  if (requirement !== 'full' && requirement !== 'deposit') {
    throw new Error('PAYMENT_REQUIREMENT must be full or deposit.');
  }
  const timing = env.PAYMENT_TIMING ?? 'before_clinic_approval';
  if (timing !== 'before_clinic_approval' && timing !== 'after_clinic_approval') {
    throw new Error('PAYMENT_TIMING is invalid.');
  }
  const vatTreatment = env.PAYMENT_VAT_TREATMENT ?? 'unconfigured';
  if (
    vatTreatment !== 'unconfigured' &&
    vatTreatment !== 'included' &&
    vatTreatment !== 'added'
  ) {
    throw new Error('PAYMENT_VAT_TREATMENT is invalid.');
  }
  const methods = (env.PAYMENT_METHODS ?? 'fake').split(',').map((v) => v.trim()).filter(Boolean);
  const depositAmountHalalas = env.PAYMENT_DEPOSIT_HALALAS ?? null;
  if (
    depositAmountHalalas !== null &&
    !/^[1-9]\d{0,11}$/u.test(depositAmountHalalas)
  ) {
    throw new Error('PAYMENT_DEPOSIT_HALALAS must be a positive integer.');
  }

  return {
    provider: providerValue,
    invoiceProvider: invoiceValue,
    rules: {
      requirement,
      depositAmountHalalas,
      timing,
      holdMinutes,
      methods,
      vatTreatment,
    },
  };
}

export function createPaymentProvider(
  configuration: PaymentConfiguration,
  env: NodeJS.ProcessEnv = process.env,
): PaymentProvider | null {
  if (configuration.provider === 'disabled') return null;
  const secret =
    env.FAKE_PAYMENT_WEBHOOK_SECRET ??
    (env.NODE_ENV === 'production'
      ? undefined
      : 'local-fake-provider-secret-do-not-use-in-production');
  if (!secret) throw new Error('FAKE_PAYMENT_WEBHOOK_SECRET is required for FakeProvider.');
  return new FakeProvider(secret);
}

export function createInvoiceProvider(
  configuration: PaymentConfiguration,
): InvoiceProvider | null {
  if (configuration.invoiceProvider === 'disabled') return null;
  return new FakeInvoiceProvider();
}
