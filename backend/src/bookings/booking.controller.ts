import {
  Body,
  Controller,
  ForbiddenException,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SessionAuthGuard } from '../auth/session-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { BookingService } from './booking.service.js';

@Controller('api/bookings')
@UseGuards(SessionAuthGuard)
export class BookingController {
  constructor(private readonly bookings: BookingService) {}

  @Post()
  create(@Body() body: unknown, @Req() request: AuthenticatedRequest) {
    const principal = request.principal!;
    if (!principal.roles.includes('customer')) {
      throw new ForbiddenException({
        code: 'CUSTOMER_ACCESS_REQUIRED',
        message: 'Customer access is required to create a booking.',
      });
    }
    return this.bookings.create(body, principal);
  }
}
