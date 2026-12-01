import { MfpService } from './mfp.service.js';
import { Test, TestingModule } from '@nestjs/testing';
import { MfpController } from './mfp.controller';

describe('MfpController', () => {
  let controller: MfpController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MfpController],
      providers: [{ provide: MfpService, useValue: {} },],
    }).compile();

    controller = module.get<MfpController>(MfpController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

