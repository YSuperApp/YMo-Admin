export type FinanceTab='recent'|'withdrawals'|'refunds';
export type ChartTab='revenue'|'payments'|'payouts'|'fees';
export function financeMoney(value:string|number|null|undefined):string{
 if(value===null||value===undefined||typeof value==='number'&&!Number.isSafeInteger(value))return '—';
 if(typeof value==='string'&&!/^-?\d+$/.test(value))return '—';
 return new Intl.NumberFormat('vi-VN').format(BigInt(value))+' ₫';
}
export function inFinancePeriod(value:string,from:string,to:string):boolean{
 const timestamp=Date.parse(value);if(!Number.isFinite(timestamp))return false;
 const localDay=new Date(timestamp+7*3600000).toISOString().slice(0,10);
 return localDay>=from.slice(0,10)&&localDay<=to.slice(0,10);
}
export function financeCsv(rows:(string|number)[][]):string{
 const cell=(value:string|number)=>{let text=String(value);if(/^[\s]*[=+\-@\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
export const financeTime=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
