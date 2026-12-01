import { TradesService } from './trades.service.js';
import { Test, TestingModule } from '@nestjs/testing';
import { TradesController } from './trades.controller.js';

describe('TradesController', () => {
  let controller: TradesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TradesController],
      providers: [{ provide: TradesService, useValue: {} },],
    }).compile();

    controller = module.get<TradesController>(TradesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

