import { Module } from '@nestjs/common';
import { MfpModule } from '../mfp/mfp.module.js';
import { InstrumentsService } from './instruments.service.js';
import { InstrumentsController } from './instruments.controller.js';

@Module({
  imports: [MfpModule],
  providers: [InstrumentsService],
  controllers: [InstrumentsController],
  exports: [InstrumentsService],
})
export class InstrumentsModule {}
