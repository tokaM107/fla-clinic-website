import { ServicesController, StaffServicesController } from './services/services.controller.js';
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { HorsesModule } from './horses/horses.module.js';
import { StaffCustomersController } from './customers/staff-customers.controller.js';
import { StaffDashboardController } from './dashboard/staff-dashboard.controller.js';
import { StaffPackagesController } from './packages/staff-packages.controller.js';
import { PackageQuotesController } from './packages/package-quotes.controller.js';
import { PackagesController } from './packages/packages.controller.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    DatabaseModule,
    AuthModule,
    BookingsModule,
    HorsesModule,
  ],
  controllers: [
    AppController,
    ServicesController,
    StaffServicesController,
    PackagesController,
    PackageQuotesController,
    StaffPackagesController,
    StaffCustomersController,
    StaffDashboardController,
  ],
  providers: [AppService],
})
export class AppModule {}
