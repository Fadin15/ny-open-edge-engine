import { mapProviderAccounts } from './provider-account.mapper.js';
describe('provider account mapping',()=>{
 it('maps identifiers without copying provider balances or status',()=>expect(mapProviderAccounts({accounts:[{id:'a',name:'Sandbox',balance:100000,status:'ACTIVE'}]})).toEqual([{externalId:'a',name:'Sandbox'}]));
 it('rejects duplicate identifiers',()=>expect(()=>mapProviderAccounts([{id:'a'},{id:'a'}])).toThrow());
 it('rejects unknown response',()=>expect(()=>mapProviderAccounts({})).toThrow());
});
