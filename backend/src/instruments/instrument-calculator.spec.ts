import { estimateLinearPosition, type PositionInput } from './instrument-calculator.js';
import type { Instrument } from './instrument.mapper.js';
const market: Instrument = {marketId:'composite|XYZ100',symbol:'XYZ100',provider:'composite',contractSize:1,tickSize:0.25,minSize:0.0001,sizeStep:0.0001,minNotional:10,maxLeverage:12,sizeDecimals:4};
const input: PositionInput = {direction:'LONG',entryPrice:25000,stopLoss:24980,riskBudget:100,leverage:5,availableMargin:30000,takeProfit:25040};
describe('linear position preview',()=>{
  it('estimates risk, margin and target without authorizing execution',()=>{
    expect(estimateLinearPosition(market,input)).toMatchObject({quantity:5,estimatedRisk:100,notional:125000,estimatedMargin:25000,estimatedTargetPnl:200,executable:false});
  });
  it('caps size by available margin',()=>expect(estimateLinearPosition(market,{...input,availableMargin:1000}).quantity).toBeCloseTo(0.2,4));
  it('supports short positions',()=>expect(estimateLinearPosition(market,{...input,direction:'SHORT',stopLoss:25020,takeProfit:24960}).estimatedTargetPnl).toBe(200));
  it('rounds fractional size down',()=>{const r=estimateLinearPosition(market,{...input,riskBudget:1.001});expect(r.quantity).toBeCloseTo(0.05,4);expect(r.estimatedRisk).toBeLessThanOrEqual(1.001);});
  it('rejects excessive leverage',()=>expect(()=>estimateLinearPosition(market,{...input,leverage:13})).toThrow());
  it('rejects invalid stop',()=>expect(()=>estimateLinearPosition(market,{...input,stopLoss:25010})).toThrow());
  it('rejects invalid tick',()=>expect(()=>estimateLinearPosition(market,{...input,entryPrice:25000.1})).toThrow());
  it('rejects insufficient notional',()=>expect(()=>estimateLinearPosition(market,{...input,riskBudget:0.001})).toThrow());
  it('rejects nonfinite values',()=>expect(()=>estimateLinearPosition(market,{...input,riskBudget:Infinity})).toThrow());
});
