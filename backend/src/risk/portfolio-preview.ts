import { BadRequestException } from '@nestjs/common';

export interface PortfolioLimits {
  equity: number;
  dailyStartingEquity: number;
  accountEquityFloor: number;
  dailyLossLimit: number;
  reservedRisk: number;
  proposedRisk: number;
}
export function previewPortfolioRisk(p: PortfolioLimits) {
  if (Object.values(p).some(v => !Number.isFinite(v) || v < 0) || p.dailyLossLimit <= 0)
    throw new BadRequestException('Invalid portfolio limits');
  const dailyRemaining = Math.max(0, p.equity - (p.dailyStartingEquity - p.dailyLossLimit));
  const drawdownRemaining = Math.max(0, p.equity - p.accountEquityFloor);
  const remainingRisk = Math.max(0, Math.min(dailyRemaining, drawdownRemaining) - p.reservedRisk);
  return {dailyRemaining, drawdownRemaining, remainingRisk,
    withinLimits: p.proposedRisk > 0 && p.proposedRisk < remainingRisk,
    executable: false, model: 'CALLER_SUPPLIED_EQUITY_FLOOR'};
}
