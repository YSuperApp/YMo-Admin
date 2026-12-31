export type WalletDateRange='all'|'today'|'month';
export function walletDateBounds(range:WalletDateRange,now=new Date()):{fromDate?:string;toDate?:string}{
 if(range==='all')return {};
 const local=new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
 if(range==='today')return {fromDate:local,toDate:local};
 const year=Number(local.slice(0,4)),month=Number(local.slice(5,7));
 return {fromDate:local.slice(0,7)+'-01',toDate:new Date(Date.UTC(year,month,0)).toISOString().slice(0,10)};
}
export function walletPages(current:number,total:number):(number|'…')[]{
 if(total<=7)return Array.from({length:Math.max(1,total)},(_,index)=>index+1);
 const start=Math.max(1,Math.min(current-2,total-4)),end=Math.min(total,start+4),pages:(number|'…')[]=[];
 if(start>1){pages.push(1);if(start>2)pages.push('…');}
 for(let page=start;page<=end;page++)pages.push(page);
 if(end<total){if(end<total-1)pages.push('…');pages.push(total);}
 return pages;
}
