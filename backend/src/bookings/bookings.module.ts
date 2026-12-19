import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { AccountBookingsController } from './account-bookings.controller.js';
import { BookingController } from './booking.controller.js';
import { BookingService } from './booking.service.js';
import { StaffBookingsController } from './staff-bookings.controller.js';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [
    BookingController,
    AccountBookingsController,
    StaffBookingsController,
  ],
  providers: [BookingService],
})
export class BookingsModule {}
