import { BadRequestException } from '@nestjs/common';
type RiskDay = { tradingDate: Date; startingBalance: number; currentBalance: number; maxDrawdown: number };
/** Static realized-balance floor for local simulation only. */
export function simulationFloor(days: RiskDay[], startingBalance: number, maxDrawdown: number): number {
  const first = [...days].sort((a,b)=>a.tradingDate.getTime()-b.tradingDate.getTime())[0];
  const floor = (first?.startingBalance ?? startingBalance) - (first?.maxDrawdown ?? maxDrawdown);
  if (!Number.isFinite(floor) || !Number.isFinite(startingBalance) || !Number.isFinite(maxDrawdown) || maxDrawdown <= 0)
    throw new BadRequestException('Invalid simulation risk limits');
  return floor;
}
