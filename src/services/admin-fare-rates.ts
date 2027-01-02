import {adminRequest} from './admin-auth';

export const FARE_VEHICLES=['motorcycle','car4','car7'] as const;
export type FareVehicle=typeof FARE_VEHICLES[number];
export const fareVehicleLabels:Record<FareVehicle,string>={motorcycle:'Xe máy',car4:'Ô tô 4 chỗ',car7:'Ô tô 7 chỗ'};
export type FareTier={vehicle:FareVehicle;fromDistanceMeters:number;toDistanceMeters:number|null;pricePerKm:number};
export type FareRateSettings={version:string;status:'active'|'missing'|'invalid';currency:'VND';minimumBillableDistanceMeters:number;updatedAt:string|null;tiers:FareTier[]};
export type FareBandDraft={toKm:string;price:string};
export type FareDraft=Record<FareVehicle,FareBandDraft[]>;

export function parseFareKm(text:string):number|null{
 const value=text.trim().replace(',','.');
 if(!/^\d{1,5}(?:\.\d{1,3})?$/.test(value))return null;
 const meters=Math.round(Number(value)*1000);return meters>0&&meters<=10000000?meters:null;
}
export function parseFarePrice(text:string):number|null{
 const value=text.trim();const normalized=/^\d{1,3}(?:\.\d{3})+$/.test(value)?value.replaceAll('.',''):value;
 if(!/^[1-9]\d{0,6}$/.test(normalized))return null;
 const price=Number(normalized);return price<=1000000?price:null;
}
export function fareDraft(tiers:FareTier[]):FareDraft{
 return Object.fromEntries(FARE_VEHICLES.map(vehicle=>[vehicle,tiers.filter(t=>t.vehicle===vehicle).sort((a,b)=>a.fromDistanceMeters-b.fromDistanceMeters)
  .map(t=>({toKm:t.toDistanceMeters===null?'':String(t.toDistanceMeters/1000).replace('.',','),price:String(t.pricePerKm)}))])) as FareDraft;
}
export function buildFareTiers(draft:FareDraft):{tiers:FareTier[];error:string}{
 const tiers:FareTier[]=[];
 for(const vehicle of FARE_VEHICLES){
  const bands=draft[vehicle];if(!Array.isArray(bands)||bands.length<1||bands.length>12)return {tiers:[],error:fareVehicleLabels[vehicle]+': cần từ 1 đến 12 bậc giá.'};
  let from=0;
  for(let i=0;i<bands.length;i++){
   const price=parseFarePrice(bands[i].price),to=i===bands.length-1?null:parseFareKm(bands[i].toKm);
   if(price===null)return {tiers:[],error:`${fareVehicleLabels[vehicle]}, bậc ${i+1}: đơn giá từ 1 đến 1.000.000đ/km, không có phần thập phân.`};
   if(i<bands.length-1&&(to===null||to<=from))return {tiers:[],error:`${fareVehicleLabels[vehicle]}, bậc ${i+1}: mốc kết thúc phải lớn hơn mốc bắt đầu, tối đa 10.000 km.`};
   tiers.push({vehicle,fromDistanceMeters:from,toDistanceMeters:to,pricePerKm:price});from=to??from;
  }
 }
 return {tiers,error:''};
}
export function previewFare(tiers:FareTier[],vehicle:FareVehicle,meters:number):number{
 const distance=Math.max(2000,meters);
 return Math.round(tiers.filter(t=>t.vehicle===vehicle).reduce((total,t)=>total+Math.max(0,Math.min(distance,t.toDistanceMeters??distance)-t.fromDistanceMeters)*t.pricePerKm/1000,0));
}
function decodeSettings(value:unknown):FareRateSettings{
 const invalid=()=>new Error('Bảng giá máy chủ trả về chưa hợp lệ. Vui lòng tải lại.');
 if(!value||typeof value!=='object')throw invalid();const data=value as FareRateSettings;
 if(typeof data.version!=='string'||!/^[0-9A-F]{64}$/i.test(data.version)||!['active','missing','invalid'].includes(data.status)||data.currency!=='VND'||data.minimumBillableDistanceMeters!==2000||
  data.updatedAt!==null&&(typeof data.updatedAt!=='string'||!Number.isFinite(Date.parse(data.updatedAt)))||!Array.isArray(data.tiers)||data.tiers.length<3||data.tiers.length>36)throw invalid();
 for(const t of data.tiers)if(!t||!FARE_VEHICLES.includes(t.vehicle)||!Number.isSafeInteger(t.fromDistanceMeters)||t.fromDistanceMeters<0||
  t.toDistanceMeters!==null&&(!Number.isSafeInteger(t.toDistanceMeters)||t.toDistanceMeters<=t.fromDistanceMeters)||!Number.isSafeInteger(t.pricePerKm)||t.pricePerKm<1||t.pricePerKm>1000000)throw invalid();
 const result=buildFareTiers(fareDraft(data.tiers));
 if(result.error||result.tiers.some(t=>!data.tiers.some(actual=>actual.vehicle===t.vehicle&&actual.fromDistanceMeters===t.fromDistanceMeters&&actual.toDistanceMeters===t.toDistanceMeters&&actual.pricePerKm===t.pricePerKm)))throw invalid();
 return {...data,tiers:result.tiers};
}
export async function getFareRates(signal?:AbortSignal):Promise<FareRateSettings>{return decodeSettings(await adminRequest('fare-rates','GET',undefined,signal));}
export async function changeFareRates(expectedVersion:string,tiers:FareTier[],note:string):Promise<FareRateSettings>{return decodeSettings(await adminRequest('fare-rates','PUT',{expectedVersion,tiers,note}));}
