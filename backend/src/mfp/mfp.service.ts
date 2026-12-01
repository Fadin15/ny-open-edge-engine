import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class MfpService {
  private readonly http: AxiosInstance;
  private readonly defaultAccountId: string;

  constructor(private readonly configService: ConfigService) {
    const baseURL = this.configService.get<string>('MFP_API_BASE_URL');
    const apiKey = this.configService.get<string>('MFP_API_KEY');
    this.defaultAccountId =
      this.configService.get<string>('MFP_DEFAULT_ACCOUNT_ID') ?? '';

    if (!baseURL || !apiKey) {
      throw new Error('Missing MFP_API_BASE_URL or MFP_API_KEY in .env');
    }

    this.http = axios.create({
      baseURL,
      timeout: 10_000,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async getAccounts() {
    try {
      const { data } = await this.http.get('/accounts');
      return data;
    } catch (error: any) {
      throw new InternalServerErrorException(
        error?.response?.data || 'Failed to fetch sandbox accounts',
      );
    }
  }

  async getAccountDetails(accountId = this.defaultAccountId) {
    try {
      const { data } = await this.http.get(`/accounts/${accountId}`);
      return data;
    } catch (error: any) {
      throw new InternalServerErrorException(
        error?.response?.data || `Failed to fetch account ${accountId}`,
      );
    }
  }

  async getMarkets() {
    try {
      const { data } = await this.http.get('/markets');
      return data;
    } catch (error: any) {
      throw new InternalServerErrorException(
        error?.response?.data || 'Failed to fetch sandbox markets',
      );
    }
  }
}