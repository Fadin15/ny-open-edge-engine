import { Test, TestingModule } from '@nestjs/testing';
import { MfpService } from './mfp.service';

describe('MfpService', () => {
  let service: MfpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MfpService],
    }).compile();

    service = module.get<MfpService>(MfpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
