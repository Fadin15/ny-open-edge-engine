import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MfpModule } from './mfp/mfp.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AccountsModule } from './accounts/accounts.module.js';
import { RiskModule } from './risk/risk.module.js';
import { TradesModule } from './trades/trades.module.js';
import { SignalsModule } from './signals/signals.module.js';

import { InstrumentsModule } from './instruments/instruments.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MfpModule,
    InstrumentsModule,
    AccountsModule,
    RiskModule,
    TradesModule,
    SignalsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}