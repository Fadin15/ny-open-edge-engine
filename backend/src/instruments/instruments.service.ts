import { Injectable, BadGatewayException, NotFoundException } from '@nestjs/common';
import { MfpService } from '../mfp/mfp.service.js';
import { normalizeMarkets, type Instrument } from './instrument.mapper.js';

@Injectable()
export class InstrumentsService {
  constructor(private readonly mfp: MfpService) {}

  async findAll(): Promise<Instrument[]> {
    const payload: unknown = await this.mfp.getMarkets();
    try {
      return normalizeMarkets(payload);
    } catch {
      throw new BadGatewayException('Invalid provider market specifications');
    }
  }

  async findOne(marketId: string): Promise<Instrument> {
    const market = (await this.findAll()).find(m => m.marketId === marketId);
    if (!market) throw new NotFoundException('Market not found');
    return market;
  }
}
