import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { requireStaff } from '../auth/require-staff.js';
import type { FakeScenario } from './payment-provider.js';
import { PaymentService } from './payment.service.js';

const fakeScenarios: FakeScenario[] = [
  'success',
  'decline',
  'delayed',
  'abandoned',
  'duplicate-webhook',
  'wrong-amount',
  'wrong-currency',
];

interface RawAuthenticatedRequest extends AuthenticatedRequest {
  rawBody?: Buffer;
}

@Controller('api')
export class PaymentController {
  constructor(private readonly payments: PaymentService) {}

  @Post('bookings/:bookingId/payments')
  @UseGuards(SessionAuthGuard)
  startPayment(
    @Param('bookingId') bookingId: string,
    @Body() body: unknown,
    @Req() request: AuthenticatedRequest,
  ) {
    const principal = request.principal!;
    this.requireCustomer(principal.roles);
    const idempotencyKey = this.readIdempotencyKey(body);
    return this.payments.startPayment(bookingId, idempotencyKey, principal);
  }

  @Get('account/bookings/:bookingId/payment')
  @UseGuards(SessionAuthGuard)
  getPayment(
    @Param('bookingId') bookingId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    this.requireCustomer(request.principal!.roles);
    return this.payments.getCustomerPayment(bookingId, request.principal!);
  }

  @Post('payment-attempts/:attemptId/fake-outcome')
  @UseGuards(SessionAuthGuard)
  fakeOutcome(
    @Param('attemptId') attemptId: string,
    @Body() body: unknown,
    @Req() request: AuthenticatedRequest,
  ) {
    this.requireCustomer(request.principal!.roles);
    const scenario = this.readFakeScenario(body);
    return this.payments.resolveFakeOutcome(
      attemptId,
      scenario,
      request.principal!,
    );
  }

  @Post('payments/webhooks/fake')
  async receiveFakeWebhook(
    @Req() request: RawAuthenticatedRequest,
    @Headers('x-fake-signature') signature: string | undefined,
  ) {
    if (process.env.NODE_ENV === 'production') throw new NotFoundException();
    if (!request.rawBody || !signature) {
      throw new ForbiddenException('Authenticated webhook signature is required.');
    }
    return this.payments.receiveWebhook(request.rawBody.toString('utf8'), signature);
  }

  @Post('staff/bookings/:bookingId/approve')
  @UseGuards(SessionAuthGuard)
  approveBooking(
    @Param('bookingId') bookingId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    const staff = request.principal!;
    requireStaff(request);
    return this.payments.approveClinicBooking(bookingId, staff);
  }

  @Post('staff/bookings/:bookingId/invoice/retry')
  @UseGuards(SessionAuthGuard)
  retryInvoice(
    @Param('bookingId') bookingId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    requireStaff(request);
    return this.payments.retryInvoice(bookingId);
  }

  private requireCustomer(roles: string[]) {
    if (!roles.includes('customer')) {
      throw new ForbiddenException({
        code: 'CUSTOMER_ACCESS_REQUIRED',
        message: 'Customer access is required.',
      });
    }
  }

  private readIdempotencyKey(value: unknown): string {
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      Object.keys(value).length !== 1 ||
      !('idempotencyKey' in value) ||
      typeof value.idempotencyKey !== 'string' ||
      value.idempotencyKey.length < 8 ||
      value.idempotencyKey.length > 120
    ) {
      throw new BadRequestException({
        code: 'INVALID_PAYMENT_REQUEST',
        message: 'Only a valid payment idempotency key is accepted.',
      });
    }
    return value.idempotencyKey;
  }

  private readFakeScenario(value: unknown): FakeScenario {
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      Object.keys(value).length !== 1 ||
      !('scenario' in value) ||
      typeof value.scenario !== 'string' ||
      !fakeScenarios.includes(value.scenario as FakeScenario)
    ) {
      throw new BadRequestException({
        code: 'INVALID_FAKE_PAYMENT_SCENARIO',
        message: 'Select a supported fake payment outcome.',
      });
    }
    return value.scenario as FakeScenario;
  }
}
