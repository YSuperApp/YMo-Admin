import {adminRequest} from './admin-auth';

export const consultationStatuses = {New:'Chưa tư vấn', InProgress:'Đang tư vấn', Completed:'Đã tư vấn'} as const;
export const consultationAreas: Record<string,string> = {hcm:'TP. Hồ Chí Minh',hanoi:'Hà Nội',danang:'Đà Nẵng',other:'Khu vực khác'};
export type ConsultationStatus = keyof typeof consultationStatuses;
export type Consultation = {id:string;fullName:string;phoneNumber:string;areaCode:string;vehicleType:'bike'|'car';status:ConsultationStatus;handledByAdminId:string|null;handledByName:string|null;note:string;createdAt:string;updatedAt:string;consultedAt:string|null};
export type ConsultationQuery = {page:number;pageSize:number;search:string;status:string};
export type ConsultationPage = {items:Consultation[];page:number;pageSize:number;totalCount:number;newCount:number;inProgressCount:number;completedCount:number};
const object = (value:unknown):value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value);
const uuid = (value:unknown):value is string => typeof value==='string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const date = (value:unknown):value is string => typeof value==='string' && Number.isFinite(Date.parse(value));
function row(value:unknown):Consultation {
 if(!object(value)||!uuid(value.id)||typeof value.fullName!=='string'||value.fullName.length>100||typeof value.phoneNumber!=='string'||!/^0[35789]\d{8}$/.test(value.phoneNumber)||typeof value.areaCode!=='string'||!Object.hasOwn(consultationAreas,value.areaCode)||!['bike','car'].includes(String(value.vehicleType))||typeof value.status!=='string'||!Object.hasOwn(consultationStatuses,value.status)||typeof value.note!=='string'||value.note.length>2000||!date(value.createdAt)||!date(value.updatedAt)||value.handledByAdminId!==null&&!uuid(value.handledByAdminId)||value.handledByName!==null&&typeof value.handledByName!=='string'||value.consultedAt!==null&&!date(value.consultedAt))throw Error('Dữ liệu yêu cầu tư vấn không hợp lệ.');
 if(value.status==='New'&&(value.handledByAdminId!==null||value.consultedAt!==null)||value.status!=='New'&&!value.handledByAdminId||value.status==='Completed'&&!value.consultedAt||value.status==='InProgress'&&value.consultedAt!==null)throw Error('Trạng thái tư vấn không hợp lệ.');
 return value as Consultation;
}
export async function getConsultations(query:ConsultationQuery,signal?:AbortSignal):Promise<ConsultationPage>{
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize)});
 if(query.search.trim())params.set('search',query.search.trim()); if(query.status)params.set('status',query.status);
 const value=await adminRequest<unknown>('driver-consultations?'+params,'GET',undefined,signal);
 if(!object(value)||!Array.isArray(value.items))throw Error('Danh sách tư vấn không hợp lệ.');
 for(const key of ['page','pageSize','totalCount','newCount','inProgressCount','completedCount'])if(!Number.isSafeInteger(value[key])||Number(value[key])<(['page','pageSize'].includes(key)?1:0))throw Error('Phân trang tư vấn không hợp lệ.');
 const items=value.items.map(row);
 if(Number(value.pageSize)>50||items.length>Number(value.pageSize)||items.length>Number(value.totalCount)||new Set(items.map(x=>x.id)).size!==items.length)throw Error('Phân trang tư vấn không hợp lệ.');
 return {...value,items} as ConsultationPage;
}
export async function claimConsultation(id:string):Promise<Consultation>{
 return row(await adminRequest<unknown>(`driver-consultations/${encodeURIComponent(id)}/claim`,'POST',{}));
}
export async function updateConsultation(id:string,note:string,complete:boolean):Promise<Consultation>{
 return row(await adminRequest<unknown>(`driver-consultations/${encodeURIComponent(id)}`,'PATCH',{note,complete}));
}
