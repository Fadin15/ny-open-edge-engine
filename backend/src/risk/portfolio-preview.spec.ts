import { previewPortfolioRisk } from './portfolio-preview.js';
const limits = {equity:99000,dailyStartingEquity:100000,accountEquityFloor:97000,dailyLossLimit:2000,reservedRisk:300,proposedRisk:200};
describe('portfolio risk preview',()=>{
  it('subtracts reserved risk from the tighter limit',()=>expect(previewPortfolioRisk(limits)).toMatchObject({remainingRisk:700,withinLimits:true,executable:false}));
  it('respects account floor independently of daily reset',()=>expect(previewPortfolioRisk({...limits,accountEquityFloor:98800}).withinLimits).toBe(false));
  it('rejects risk at the boundary',()=>expect(previewPortfolioRisk({...limits,proposedRisk:700}).withinLimits).toBe(false));
  it('rejects invalid inputs',()=>expect(()=>previewPortfolioRisk({...limits,reservedRisk:-1})).toThrow());
});
