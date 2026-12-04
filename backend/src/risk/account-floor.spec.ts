import { simulationFloor } from './account-floor.js';
describe('static simulation floor',()=>{
  it('does not reset after a losing day',()=>expect(simulationFloor([{tradingDate:new Date('2026-12-01'),startingBalance:100000,currentBalance:99000,maxDrawdown:3000}],99000,3000)).toBe(97000));
  it('initializes a new account floor',()=>expect(simulationFloor([],100000,3000)).toBe(97000));
  it('rejects invalid drawdown',()=>expect(()=>simulationFloor([],100000,0)).toThrow());
});
