import { SignalsService } from './signals.service.js';
import { Test, TestingModule } from '@nestjs/testing';
import { SignalsController } from './signals.controller.js';

describe('SignalsController', () => {
  let controller: SignalsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SignalsController],
      providers: [{ provide: SignalsService, useValue: {} },],
    }).compile();

    controller = module.get<SignalsController>(SignalsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

