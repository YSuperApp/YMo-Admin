import type {Trip,TripStatus} from '../constants/dashboard';
import {adminRequest} from './admin-auth';

export const tripStatuses:Record<string,TripStatus>={Searching:'searching',Assigned:'picking-up',Arrived:'arrived',InProgress:'ongoing',Completed:'completed',Cancelled:'cancelled',Unmatched:'unmatched',PendingDispatch:'pending-dispatch'};
export type AdminTripRow={id:string;code:string;service:'bike'|'car';status:string;driver:string;customer:string;fare:number|null;createdAt:string;pickup:string;destination:string};
export type AdminTripPage={items:AdminTripRow[];page:number;pageSize:number;totalCount:number};
export type AdminTripQuery={page:number;pageSize:number;search:string;status:string;fromDate:string;toDate:string};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const invalid=()=>Error('Máy chủ trả về danh sách chuyến xe không hợp lệ.');
export async function getAdminTrips(query:AdminTripQuery,signal?:AbortSignal):Promise<AdminTripPage>{
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize)});
 for(const key of ['search','status','fromDate','toDate'] as const)if(query[key].trim())params.set(key,query[key].trim());
 const value=await adminRequest<unknown>('trips?'+params.toString(),'GET',undefined,signal);
 if(!object(value)||!Array.isArray(value.items)||!Number.isSafeInteger(value.page)||Number(value.page)<1||!Number.isSafeInteger(value.pageSize)||Number(value.pageSize)<1||Number(value.pageSize)>50||!Number.isSafeInteger(value.totalCount)||Number(value.totalCount)<value.items.length||value.items.length>Number(value.pageSize))throw invalid();
 const ids=new Set<string>();
 for(const row of value.items){
  if(!object(row)||typeof row.id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(row.id)||ids.has(row.id)||!['bike','car'].includes(String(row.service))||typeof row.status!=='string'||!Object.hasOwn(tripStatuses,row.status)||typeof row.createdAt!=='string'||!Number.isFinite(Date.parse(row.createdAt))||row.fare!==null&&(typeof row.fare!=='number'||!Number.isFinite(row.fare)||row.fare<0))throw invalid();
  for(const key of ['code','driver','customer','pickup','destination'])if(typeof row[key]!=='string'||String(row[key]).length>4096)throw invalid();
  ids.add(row.id);
 }
 return value as AdminTripPage;
}
export function tripFromRow(row:AdminTripRow):Trip{
 return {id:row.code||row.id,recordId:row.id,service:row.service==='bike'?'YMo Bike':'YMo Car',status:tripStatuses[row.status]??'unknown',driver:row.driver,customer:row.customer,fare:row.fare,time:new Date(row.createdAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),from:row.pickup,to:row.destination};
}
