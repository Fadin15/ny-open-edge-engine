import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MfpService } from './mfp.service';

describe('MfpService', () => {
  let service: MfpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: ConfigService, useValue: { get: (key: string) => ({ MFP_API_BASE_URL: 'https://example.invalid', MFP_API_KEY: 'test-key', MFP_DEFAULT_ACCOUNT_ID: 'test-account' } as Record<string, string>)[key] } },MfpService],
    }).compile();

    service = module.get<MfpService>(MfpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

