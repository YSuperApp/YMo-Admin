function utcDate(year:number,month:number,day:number){const date=new Date(0);date.setUTCFullYear(year,month,day);date.setUTCHours(0,0,0,0);return date;}
function isoDate(date:Date){return `${String(date.getUTCFullYear()).padStart(4,'0')}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;}
export function parseDate(value:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const [year,month,day]=value.split('-').map(Number);if(year<1||month<1||month>12||day<1||day>31)return null;
 const date=utcDate(year,month-1,day);return isoDate(date)===value?{year,month:month-1,day}:null;
}
export function dateLabel(value:string){return parseDate(value)?value.split('-').reverse().join('/') : '';}
export function shiftMonth(year:number,month:number,offset:number){const index=Math.max(12,Math.min(9999*12+11,year*12+month+offset));return {year:Math.floor(index/12),month:index%12};}
export function calendarDays(year:number,month:number){
 const first=utcDate(year,month,1),offset=(first.getUTCDay()+6)%7;
 return Array.from({length:42},(_,index)=>{const date=utcDate(year,month,1-offset+index),iso=isoDate(date);return {iso,day:date.getUTCDate(),current:date.getUTCMonth()===month,valid:date.getUTCFullYear()>=1&&date.getUTCFullYear()<=9999};});
}
