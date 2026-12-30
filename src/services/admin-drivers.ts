import {adminRequest} from './admin-auth';

export type DriverStatus=0|1|2|3|4|5|6;
export type DriverListItem={id:string;username:string;fullName:string|null;status:DriverStatus;isOnline:boolean;operatingArea:string|null;vehicleType:1|2|null;licensePlate:string|null;lastLoginAt:string|null;avatarUrl?:string|null;seatCount?:number|null;joinedAt?:string|null;updatedAt?:string|null};
export type DriverListPage={items:DriverListItem[];page:number;pageSize:number;totalCount:number};
export type Paper=Record<string,string|number|boolean|null>;
export type DriverBankOption={code:string;shortName:string;name:string;logoUrl:string};
export type OfficeBank={id:string;bankCode:string;bankName:string;accountNumber:string;accountHolderName:string;createdAt:string;updatedAt:string};
export type OfficeDriverDetail={username:string;officeRegistration:boolean;editable:boolean;contractVersion:string;bank?:OfficeBank|null;issues:{code:string;message:string}[];onboarding:{
 profile:{id:string;phoneNumber?:string|null;fullName:string|null;avatarUrl:string|null;dateOfBirth:string|null;gender:number|null;operatingArea:string|null;status:DriverStatus;isOnline:boolean};
 vehicle:{id:string;vehicleType:1|2;brand:string|null;color:string|null;licensePlate:string|null;seatCount:number|null;status:number}|null;
 documents:{identityCard:Paper|null;drivingLicense:Paper|null;contract:Paper|null;vehicleRegistration:Paper|null;vehicleInspection:Paper|null};
}};
const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const invalid=()=>new Error('Máy chủ trả về dữ liệu tài xế không hợp lệ.');
const nullableText=(value:unknown,limit=2048)=>value===null||typeof value==='string'&&value.length<=limit;
export function decodeDriverPage(value:unknown):DriverListPage{
 if(!object(value)||!Array.isArray(value.items)||value.items.length>50||!Number.isSafeInteger(value.totalCount)||Number(value.totalCount)<value.items.length||!Number.isSafeInteger(value.page)||Number(value.page)<1||!Number.isSafeInteger(value.pageSize)||Number(value.pageSize)<1||Number(value.pageSize)>50)throw invalid();
 if(value.items.length>Number(value.pageSize))throw invalid();
 const ids=new Set<string>();
 for(const row of value.items){if(!object(row)||typeof row.id!=='string'||!guid.test(row.id)||ids.has(row.id)||typeof row.username!=='string'||!Number.isInteger(row.status)||Number(row.status)<0||Number(row.status)>6||typeof row.isOnline!=='boolean'||![null,1,2].includes(row.vehicleType as number|null))throw invalid();ids.add(row.id);for(const key of ['fullName','operatingArea','licensePlate','lastLoginAt'])if(row[key]!==null&&(typeof row[key]!=='string'||String(row[key]).length>255))throw invalid();}
 for(const row of value.items){
  if(row.avatarUrl!==undefined&&!nullableText(row.avatarUrl))throw invalid();
  if(row.updatedAt!=null&&(typeof row.updatedAt!=='string'||!Number.isFinite(Date.parse(row.updatedAt))))throw invalid();
  if(row.seatCount!=null&&(!Number.isInteger(row.seatCount)||row.seatCount<1||row.seatCount>64))throw invalid();
  if(row.joinedAt!=null&&(typeof row.joinedAt!=='string'||!Number.isFinite(Date.parse(row.joinedAt))))throw invalid();
 }
 return value as DriverListPage;
}
export function decodeOfficeDetail(value:unknown):OfficeDriverDetail{
 if(!object(value)||typeof value.username!=='string'||typeof value.officeRegistration!=='boolean'||typeof value.editable!=='boolean'||typeof value.contractVersion!=='string'||!Array.isArray(value.issues)||!object(value.onboarding)||!object(value.onboarding.profile)||!object(value.onboarding.documents))throw invalid();
 const p=value.onboarding.profile;
 if(typeof p.id!=='string'||!guid.test(p.id)||!Number.isInteger(p.status)||Number(p.status)<0||Number(p.status)>6||typeof p.isOnline!=='boolean')throw invalid();
 for(const key of ['fullName','avatarUrl','dateOfBirth','operatingArea'])if(!nullableText(p[key]))throw invalid();
 if(p.gender!==null&&(!Number.isInteger(p.gender)||Number(p.gender)<0||Number(p.gender)>3))throw invalid();
 if(p.phoneNumber!==undefined&&p.phoneNumber!==null&&(typeof p.phoneNumber!=='string'||!/^\+?\d{7,15}$/.test(p.phoneNumber)))throw invalid();
 const vehicle=value.onboarding.vehicle;
 if(vehicle!==null){
  if(!object(vehicle)||typeof vehicle.id!=='string'||!guid.test(vehicle.id)||![1,2].includes(Number(vehicle.vehicleType))||!Number.isInteger(vehicle.vehicleType)||!Number.isInteger(vehicle.status)||Number(vehicle.status)<0||Number(vehicle.status)>5)throw invalid();
  for(const key of ['brand','color','licensePlate'])if(!nullableText(vehicle[key]))throw invalid();
  if(vehicle.seatCount!==null&&(!Number.isInteger(vehicle.seatCount)||Number(vehicle.seatCount)<1||Number(vehicle.seatCount)>64))throw invalid();
 }
 for(const key of ['identityCard','drivingLicense','contract','vehicleRegistration','vehicleInspection']){
  const paper=value.onboarding.documents[key];if(paper===null)continue;if(!object(paper))throw invalid();
  for(const [field,entry] of Object.entries(paper)){
   if(!nullableText(entry,field==='content'?30000:2048)&&typeof entry!=='number'&&typeof entry!=='boolean')throw invalid();
   if(field==='signedAt'&&entry!==null&&(typeof entry!=='string'||!Number.isFinite(Date.parse(entry))))throw invalid();
  }
 }
 for(const issue of value.issues)if(!object(issue)||typeof issue.code!=='string'||typeof issue.message!=='string')throw invalid();
 if(value.bank!=null){const bank=value.bank;if(!object(bank)||typeof bank.id!=='string'||!guid.test(bank.id))throw invalid();for(const [key,max] of [['bankCode',20],['bankName',150],['accountNumber',50],['accountHolderName',150]] as const)if(typeof bank[key]!=='string'||!bank[key].trim()||bank[key].length>max)throw invalid();}
 return value as OfficeDriverDetail;
}
export async function driverBankOptions(signal?:AbortSignal):Promise<DriverBankOption[]>{
 const value=await adminRequest<unknown>('drivers/banks','GET',undefined,signal);
 if(!Array.isArray(value)||value.length<1||value.length>200)throw invalid();
 const codes=new Set<string>();
 for(const bank of value){
  if(!object(bank)||typeof bank.code!=='string'||!bank.code.trim()||bank.code.length>20||codes.has(bank.code)||typeof bank.shortName!=='string'||!bank.shortName.trim()||bank.shortName.length>150||typeof bank.name!=='string'||!bank.name.trim()||bank.name.length>150||typeof bank.logoUrl!=='string'||!/^https:\/\/cdn\.vietqr\.io\/img\/(?:[a-zA-Z0-9_.-]|%20)+\.png$/.test(bank.logoUrl))throw invalid();
  codes.add(bank.code);
 }
 return value as DriverBankOption[];
}
export type DriverQuery={search:string;status:string;vehicleType:string;page:number;pageSize?:number;operatingArea?:string};
export async function listDrivers(query:DriverQuery,signal?:AbortSignal,officeDrafts=false){
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize??20)});if(query.search.trim())params.set('search',query.search.trim());if(query.status)params.set('status',query.status);if(query.vehicleType)params.set('vehicleType',query.vehicleType);if(query.operatingArea)params.set('operatingArea',query.operatingArea);
 return decodeDriverPage(await adminRequest((officeDrafts?'drivers/office-drafts?':'drivers?')+params.toString(),'GET',undefined,signal));
}
export async function driverOperatingAreas(signal?:AbortSignal,officeDrafts=false){
 const value=await adminRequest<unknown>(officeDrafts?'drivers/office-drafts/operating-areas':'drivers/operating-areas','GET',undefined,signal);
 if(!Array.isArray(value)||value.length>200||value.some(area=>typeof area!=='string'||!area.trim()||area.length>255))throw invalid();
 return [...new Set(value)] as string[];
}
export async function getOfficeDriver(id:string,signal?:AbortSignal,registration=true){return decodeOfficeDetail(await adminRequest(`drivers/${id}/${registration?'office':'record'}`,'GET',undefined,signal));}
export async function createOfficeDriver(input:{username:string;password:string;fullName:string}){return decodeOfficeDetail(await adminRequest('drivers','POST',input));}
export async function saveOfficeDriver(id:string,input:unknown){return decodeOfficeDetail(await adminRequest(`drivers/${id}/office`,'PUT',input));}
export async function activateOfficeDriver(id:string){return decodeOfficeDetail(await adminRequest(`drivers/${id}/office/activate`,'POST',{originalsChecked:true,signedContractChecked:true}));}
export async function uploadOfficeFile(id:string,file:File){
 const data=new FormData();data.append('file',file);const value=await adminRequest<unknown>(`drivers/${id}/files`,'POST',data);
 if(!object(value)||typeof value.key!=='string'||!value.key.startsWith(`drivers/${id}/`)||value.key.includes('..')||typeof value.contentType!=='string')throw invalid();
 return value.key;
}
export function officeFile(id:string,key:string,signal?:AbortSignal){return adminRequest<Blob>(`drivers/${id}/files?key=${encodeURIComponent(key)}`,'GET',undefined,signal,'blob');}
