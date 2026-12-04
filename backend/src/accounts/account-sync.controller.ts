import { Controller,Post } from '@nestjs/common';
import { AccountSyncService } from './account-sync.service.js';
@Controller('accounts')
export class AccountSyncController {
  constructor(private readonly service:AccountSyncService){}
  @Post('sync/mfp') sync(){return this.service.sync();}
}
