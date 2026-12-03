import { Injectable, BadGatewayException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { retryRead } from './retry-read.js';

@Injectable()
export class MfpService {
  private readonly http: AxiosInstance;
  private readonly defaultAccountId: string;

  constructor(configService: ConfigService) {
    const baseURL = configService.get<string>('MFP_API_BASE_URL');
    const apiKey = configService.get<string>('MFP_API_KEY');
    this.defaultAccountId = configService.get<string>('MFP_DEFAULT_ACCOUNT_ID') ?? '';
    if (!baseURL || !apiKey) {
      throw new Error('Missing MFP_API_BASE_URL or MFP_API_KEY in .env');
    }
    this.http = axios.create({
      baseURL,
      timeout: 10_000,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    });
  }

  private async get(path: string): Promise<unknown> {
    try {
      return await retryRead(async () => {
        const { data } = await this.http.get<unknown>(path);
        return data;
      });
    } catch (error: unknown) {
      if (error instanceof ServiceUnavailableException) throw error;
      // Do not expose provider response bodies, request configuration or credentials.
      throw new BadGatewayException('Provider request failed');
    }
  }

  getAccounts() { return this.get('/accounts'); }

  getAccountDetails(accountId = this.defaultAccountId) {
    if (!accountId.trim()) throw new BadRequestException('Account ID is required');
    return this.get(`/accounts/${encodeURIComponent(accountId)}`);
  }

  getMarkets() { return this.get('/markets'); }
}
