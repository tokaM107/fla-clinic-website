import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import {
  createInvoiceProvider,
  createPaymentProvider,
  INVOICE_PROVIDER,
  PAYMENT_CONFIGURATION,
  PAYMENT_PROVIDER,
  readPaymentConfiguration,
} from './payment-config.js';
import { PaymentController } from './payment.controller.js';
import { PaymentService } from './payment.service.js';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [PaymentController],
  providers: [
    {
      provide: PAYMENT_CONFIGURATION,
      useFactory: () => readPaymentConfiguration(),
    },
    {
      provide: PAYMENT_PROVIDER,
      useFactory: (configuration) => createPaymentProvider(configuration),
      inject: [PAYMENT_CONFIGURATION],
    },
    {
      provide: INVOICE_PROVIDER,
      useFactory: (configuration) => createInvoiceProvider(configuration),
      inject: [PAYMENT_CONFIGURATION],
    },
    PaymentService,
  ],
  exports: [PaymentService],
})
export class PaymentsModule {}
