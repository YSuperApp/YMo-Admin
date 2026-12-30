import {adminRequest} from './admin-auth';
import {decodeOfficeDetail} from './admin-drivers';

export type DriverSummary={joinedAt:string|null;lastLoginAt:string|null;totalTrips:number;completedTrips:number;cancelledTrips:number;totalOnlineSeconds:number;completionRate:number|null;averageRating:number|null;ratingCount:number;balance:number|null;heldBalance:number|null;bankName:string|null;bankAccountLast4:string|null};
export type DriverActivity={id:string;action:string;actor:string;description:string|null;createdAt:string;status:number|null};
export type DriverTrip={id:string;tripId:string;tripCode:string;status:'completed'|'cancelled';endedAt:string;pickupLabel:string;destinationLabel:string;fareAmount:string|null;distanceMeters:number|null;vehicleType?:1|2;seatCount?:number|null;payment?:0|1|null};
export type DetailPage<T>={items:T[];page:number;pageSize:number;totalCount:number};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const invalid=()=>Error('Dữ liệu chi tiết tài xế không hợp lệ.');
const date=(value:unknown)=>typeof value==='string'&&Number.isFinite(Date.parse(value));
export async function getDriverSummary(id:string,signal?:AbortSignal){
 const value=await adminRequest<unknown>(`drivers/${id}/summary`,'GET',undefined,signal);if(!object(value))throw invalid();
 for(const key of ['totalTrips','completedTrips','cancelledTrips','totalOnlineSeconds','ratingCount'])if(!Number.isSafeInteger(value[key])||Number(value[key])<0)throw invalid();
 for(const key of ['completionRate','averageRating','balance','heldBalance'])if(value[key]!==null&&(typeof value[key]!=='number'||!Number.isFinite(value[key])||Number(value[key])<0))throw invalid();
 if(value.completionRate!==null&&Number(value.completionRate)>100||value.averageRating!==null&&Number(value.averageRating)>5)throw invalid();
 for(const key of ['joinedAt','lastLoginAt'])if(value[key]!==null&&!date(value[key]))throw invalid();
 for(const key of ['bankName','bankAccountLast4'])if(value[key]!==null&&typeof value[key]!=='string')throw invalid();
 return value as DriverSummary;
}
function page(value:unknown):DetailPage<Record<string,unknown>>{
 if(!object(value)||!Array.isArray(value.items)||value.items.length>50||value.items.some(row=>!object(row)||typeof row.id!=='string')||!Number.isSafeInteger(value.page)||Number(value.page)<1||!Number.isSafeInteger(value.pageSize)||Number(value.pageSize)<1||Number(value.pageSize)>50||!Number.isSafeInteger(value.totalCount)||Number(value.totalCount)<value.items.length)throw invalid();
 return value as DetailPage<Record<string,unknown>>;
}
export async function getDriverActivity(id:string,currentPage:number,notesOnly=false,signal?:AbortSignal){
 const value=page(await adminRequest(`drivers/${id}/activity?page=${currentPage}&pageSize=10&notesOnly=${notesOnly}`,'GET',undefined,signal));
 for(const row of value.items)if(typeof row.action!=='string'||typeof row.actor!=='string'||!date(row.createdAt)||row.description!==null&&typeof row.description!=='string'||row.status!==null&&!Number.isInteger(row.status))throw invalid();
 return value as DetailPage<DriverActivity>;
}
export async function getDriverTrips(id:string,currentPage:number,signal?:AbortSignal){
 const value=page(await adminRequest(`drivers/${id}/trips?page=${currentPage}&pageSize=10`,'GET',undefined,signal));
 for(const row of value.items)if(!['completed','cancelled'].includes(String(row.status))||!date(row.endedAt)||typeof row.tripCode!=='string'||typeof row.tripId!=='string'||typeof row.pickupLabel!=='string'||typeof row.destinationLabel!=='string'||row.fareAmount!==null&&(typeof row.fareAmount!=='string'||!/^\d+(\.\d+)?$/.test(row.fareAmount)))throw invalid();
 return value as DetailPage<DriverTrip>;
}
export async function updateDriverRecord(id:string,input:{phoneNumber?:string;fullName:string;dateOfBirth:string;gender:number;operatingArea:string}){return decodeOfficeDetail(await adminRequest(`drivers/${id}/record`,'PUT',input));}
export function addDriverNote(id:string,content:string){return adminRequest<void>(`drivers/${id}/notes`,'POST',{content});}
