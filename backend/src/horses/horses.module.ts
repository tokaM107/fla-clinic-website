import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { AccountHorsesController } from './account-horses.controller.js';
import { HorsesController } from './horses.controller.js';
import { StaffHorsesController } from './staff-horses.controller.js';
@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [
    HorsesController,
    AccountHorsesController,
    StaffHorsesController,
  ],
})
export class HorsesModule {}
