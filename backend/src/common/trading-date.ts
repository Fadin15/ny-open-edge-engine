// Session-date convention only; not an exchange holiday calendar.
export function getTradingDate(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const date = new Date(Date.UTC(get('year'), get('month') - 1, get('day')));
  if (get('hour') >= 18) date.setUTCDate(date.getUTCDate() + 1);
  return date;
}
