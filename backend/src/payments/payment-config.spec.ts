import { readPaymentConfiguration } from './payment-config.js';

describe('payment configuration', () => {
  it('rejects FakeProvider and fake invoices in production', () => {
    expect(() =>
      readPaymentConfiguration({
        NODE_ENV: 'production',
        PAYMENT_PROVIDER: 'fake',
        INVOICE_PROVIDER: 'disabled',
      }),
    ).toThrow('PAYMENT_PROVIDER=fake is forbidden in production.');
    expect(() =>
      readPaymentConfiguration({
        NODE_ENV: 'production',
        PAYMENT_PROVIDER: 'disabled',
        INVOICE_PROVIDER: 'fake',
      }),
    ).toThrow('INVOICE_PROVIDER=fake is forbidden in production.');
  });

  it('uses the fake adapters in development and returns placeholder rules', () => {
    const configuration = readPaymentConfiguration({ NODE_ENV: 'development' });
    expect(configuration).toMatchObject({
      provider: 'fake',
      invoiceProvider: 'fake',
      rules: {
        requirement: 'full',
        depositAmountHalalas: null,
        timing: 'before_clinic_approval',
        holdMinutes: 10,
        vatTreatment: 'unconfigured',
      },
    });
  });
});
