import { Module } from '@nestjs/common';
import { MfpService } from './mfp.service.js';
import { MfpController } from './mfp.controller.js';

@Module({
  providers: [MfpService],
  exports: [MfpService],
  controllers: [MfpController]
})
export class MfpModule {}
