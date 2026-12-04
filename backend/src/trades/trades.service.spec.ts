import { InstrumentsService } from '../instruments/instruments.service.js';
﻿import { PrismaService } from '../prisma/prisma.service.js';
import { Test, TestingModule } from '@nestjs/testing';
import { TradesService } from './trades.service.js';

describe('TradesService', () => {
  let service: TradesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{provide: InstrumentsService,useValue:{}}, { provide: PrismaService, useValue: {} },TradesService],
    }).compile();

    service = module.get<TradesService>(TradesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

