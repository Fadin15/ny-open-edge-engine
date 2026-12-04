import { simulationSpec,validateSize,aligned } from './simulation-spec.js';
import { calculatePnl } from '../common/market-specs.js';
const market={marketId:'composite|XYZ100',symbol:'XYZ100',provider:'composite',contractSize:1,tickSize:1e-8,minSize:0.0001,sizeStep:0.0001,minNotional:10,maxLeverage:12,sizeDecimals:4};
describe('simulated specifications',()=>{
 it('retains CME multiplier and integer size',()=>{const s=simulationSpec('MNQ',null);expect(s.pointValue).toBe(2);expect(()=>validateSize(0.5,25000,s)).toThrow();});
 it('supports fractional provider size',()=>{const s=simulationSpec('XYZ100',market);expect(()=>validateSize(0.1234,25000,s)).not.toThrow();expect(calculatePnl('LONG',25000,25010,0.1234,s.pointValue)).toBeCloseTo(1.234);});
 it('rejects wrong symbol, step and minimum notional',()=>{expect(()=>simulationSpec('NQ',market)).toThrow();const s=simulationSpec('XYZ100',market);expect(()=>validateSize(0.12345,25000,s)).toThrow();expect(()=>validateSize(0.0001,25000,s)).toThrow();});
 it('accepts fine price ticks',()=>expect(aligned(25000.1,1e-8)).toBe(true));
});
