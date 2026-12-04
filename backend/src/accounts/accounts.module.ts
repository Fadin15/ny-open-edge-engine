
import { MfpModule } from '../mfp/mfp.module.js';
import { AccountSyncService } from './account-sync.service.js';
import { AccountSyncController } from './account-sync.controller.js';
import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller.js';
import { AccountsService } from './accounts.service.js';

@Module({
  imports: [MfpModule],
  controllers: [AccountsController, AccountSyncController],
  providers: [AccountsService,AccountSyncService],
})
export class AccountsModule {}
