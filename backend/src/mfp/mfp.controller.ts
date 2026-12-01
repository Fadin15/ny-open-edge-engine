import { Controller, Get, Param } from '@nestjs/common';
import { MfpService } from './mfp.service.js';

@Controller('mfp')
export class MfpController {
  constructor(private readonly mfpService: MfpService) {}

  @Get('accounts')
  getAccounts() {
    return this.mfpService.getAccounts();
  }

  @Get('account')
  getDefaultAccount() {
    return this.mfpService.getAccountDetails();
  }

  @Get('accounts/:id')
  getAccountById(@Param('id') id: string) {
    return this.mfpService.getAccountDetails(id);
  }

  @Get('markets')
  getMarkets() {
    return this.mfpService.getMarkets();
  }
}