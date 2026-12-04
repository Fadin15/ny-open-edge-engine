import { InstrumentsService } from '../instruments/instruments.service.js';
﻿import { RiskService } from '../risk/risk.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Test, TestingModule } from '@nestjs/testing';
import { SignalsService } from './signals.service.js';

describe('SignalsService', () => {
  let service: SignalsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{provide: InstrumentsService,useValue:{}}, { provide: RiskService, useValue: {} },{ provide: PrismaService, useValue: {} },SignalsService],
    }).compile();

    service = module.get<SignalsService>(SignalsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});


