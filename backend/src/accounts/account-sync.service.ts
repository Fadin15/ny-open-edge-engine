import { Injectable, BadGatewayException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { MfpService } from '../mfp/mfp.service.js';
import { mapProviderAccounts } from './provider-account.mapper.js';
@Injectable()
export class AccountSyncService {
  constructor(private readonly prisma:PrismaService,private readonly mfp:MfpService){}
  async sync(){
    const payload=await this.mfp.getAccounts();
    let rows:ReturnType<typeof mapProviderAccounts>;
    try { rows=mapProviderAccounts(payload); } catch {throw new BadGatewayException('Invalid provider account response');}
    return this.prisma.db.transaction(async tx=>{
      const accounts=tx.orm.public.TradingAccount;
      let imported=0,existing=0;
      for(const row of rows){
        const found=await accounts.where({externalId:row.externalId}).first();
        if(found){if(found.provider!=='MyFundedPerps')throw new ConflictException('Provider account identifier collision');existing++;continue;}
        await accounts.create({provider:'MyFundedPerps',externalId:row.externalId,name:row.name,status:'SYNCED'});
        imported++;
      }
      return {imported,existing,executionEnabled:false};
    },{isolationLevel:'Serializable'});
  }
}
