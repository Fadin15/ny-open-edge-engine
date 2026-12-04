export function mapProviderAccounts(payload:unknown): {externalId:string;name:string|null}[] {
  const envelope=payload as Record<string,unknown>|null;
  const rows=Array.isArray(payload)?payload:envelope?.accounts??envelope?.data;
  if (!Array.isArray(rows)) throw new Error('Unexpected account response');
  const seen=new Set<string>();
  return rows.map((item:unknown)=>{
    if (!item||typeof item!=='object') throw new Error('Invalid account');
    const r=item as Record<string,unknown>;
    const id=r.account_id??r.id;
    if (typeof id!=='string'||!id.trim()||seen.has(id)) throw new Error('Invalid or duplicate account ID');
    seen.add(id);
    return {externalId:id,name:typeof r.name==='string'?r.name:null};
  });
}
