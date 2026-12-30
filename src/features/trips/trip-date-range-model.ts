import {parseDate} from '../drivers/driver-date-model';

export type TripDateRange={fromDate:string;toDate:string};
export const tripRangePresets=[
 {id:'today',label:'Hôm nay'},{id:'yesterday',label:'Hôm qua'},
 ...[7,14,30,60,90,180,365].map(days=>({id:'last'+days,label:days+' ngày qua'})),
 {id:'thisMonth',label:'Tháng này'},{id:'lastMonth',label:'Tháng trước'},
 {id:'thisYear',label:'Năm nay'},{id:'lastYear',label:'Năm trước'},
];
export function presetTripRange(id:string,today:string):TripDateRange|null{
 if(!parseDate(today))return null;
 const shift=(days:number)=>{const date=new Date(today+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+days);return date.toISOString().slice(0,10);};
 let range:TripDateRange;
 const days=/^last(7|14|30|60|90|180|365)$/.exec(id);
 if(days)range={fromDate:shift(1-Number(days[1])),toDate:today};
 else if(id==='today')range={fromDate:today,toDate:today};
 else if(id==='yesterday')range={fromDate:shift(-1),toDate:shift(-1)};
 else if(id==='thisMonth')range={fromDate:today.slice(0,7)+'-01',toDate:today};
 else if(id==='lastMonth'){const date=new Date(today.slice(0,7)+'-01T12:00:00Z');date.setUTCDate(0);const end=date.toISOString().slice(0,10);range={fromDate:end.slice(0,7)+'-01',toDate:end};}
 else if(id==='thisYear')range={fromDate:today.slice(0,4)+'-01-01',toDate:today};
 else if(id==='lastYear'){const year=Number(today.slice(0,4))-1;range={fromDate:year+'-01-01',toDate:year+'-12-31'};}
 else return null;
 range.fromDate=range.fromDate<'2000-01-01'?'2000-01-01':range.fromDate;
 return canApplyTripRange(range,today)?range:null;
}
export function tripRangeDays(range:TripDateRange){
 return parseDate(range.fromDate)&&parseDate(range.toDate)&&range.fromDate<=range.toDate?Math.round((Date.parse(range.toDate+'T00:00:00Z')-Date.parse(range.fromDate+'T00:00:00Z'))/86400000)+1:0;
}
export function selectTripRangeDate(range:TripDateRange,iso:string):TripDateRange{
 if(!range.fromDate||range.toDate)return {fromDate:iso,toDate:''};
 return iso<range.fromDate?{fromDate:iso,toDate:range.fromDate}:{fromDate:range.fromDate,toDate:iso};
}
export function canApplyTripRange(range:TripDateRange,today:string){
 return !!parseDate(range.fromDate)&&!!parseDate(range.toDate)&&range.fromDate>='2000-01-01'&&range.fromDate<=range.toDate&&range.toDate<=today;
}
