import {adminRequest} from './admin-auth';

export type RequestType='support'|'complaint';
export type RequestStatus='pending'|'processing'|'resolved'|'rejected';
export const requestStatuses:Record<RequestStatus,string>={pending:'Chờ tiếp nhận',processing:'Đang xử lý',resolved:'Đã xử lý',rejected:'Từ chối'};
export const requestTopicLabels:Record<string,string>={trip:'Chuyến đi / Hủy chuyến',payment:'Thanh toán / Biên nhận',technical:'Lỗi kỹ thuật',driver:'Tài xế (thái độ, hành vi)',route:'Địa điểm / Lộ trình',belongings:'Vật dụng thất lạc',safety:'An toàn trong chuyến đi',other:'Góp ý khác','booking-help':'Đặt xe / Đổi hoặc hủy chuyến','pickup-help':'Hỗ trợ điểm đón / Điểm đến','driver-contact':'Liên hệ tài xế','payment-help':'Hướng dẫn thanh toán','receipt-help':'Tra cứu cước phí / Biên nhận','lost-item-help':'Tìm đồ để quên trên xe','app-help':'Hướng dẫn sử dụng ứng dụng','other-help':'Hỗ trợ khác'};
export type ServiceRequestRow={id:string;requestType:RequestType;senderType:'customer'|'driver';senderName:string;tripId:string|null;tripCode:string|null;topic:string;status:RequestStatus;assignedAdminId:string|null;assignedAdminName:string|null;version:string;createdAt:string;updatedAt:string;resolvedAt:string|null};
export type RequestAttachment={type:'image'|'video';storageKey:string;fileName:string;contentType:string;sizeBytes:number};
export type RequestHistory={action:string;actorName:string;note:string|null;createdAt:string};
export type ServiceRequestDetail={request:ServiceRequestRow;content:string;attachments:RequestAttachment[];resolution:string;history:RequestHistory[]};
export type ServiceRequestQuery={page:number;pageSize:number;search:string;status:string;senderType:string};
export type ServiceRequestPage={items:ServiceRequestRow[];page:number;pageSize:number;totalCount:number;pendingCount:number;processingCount:number;resolvedCount:number;rejectedCount:number};
export type RequestAssignee={id:string;name:string};
const guid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const date=(x:unknown)=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const nullableText=(x:unknown)=>x===null||typeof x==='string';
const integer=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
function invalid():never{throw new Error('Dữ liệu yêu cầu không hợp lệ. Vui lòng tải lại.');}
function route(type:RequestType){if(type!=='support'&&type!=='complaint')return invalid();return `service-requests/${type}`;}
function row(value:unknown,type:RequestType):ServiceRequestRow{
 if(!object(value)||typeof value.id!=='string'||!guid.test(value.id)||value.requestType!==type||!['customer','driver'].includes(String(value.senderType))||typeof value.senderName!=='string'||typeof value.topic!=='string'||!Object.hasOwn(requestStatuses,String(value.status))||typeof value.version!=='string'||!(/^[1-9][0-9]*$/).test(value.version)||!date(value.createdAt)||!date(value.updatedAt)||value.resolvedAt!==null&&!date(value.resolvedAt)||!nullableText(value.tripCode)||!nullableText(value.assignedAdminName)||value.tripId!==null&&(typeof value.tripId!=='string'||!guid.test(value.tripId))||value.assignedAdminId!==null&&(typeof value.assignedAdminId!=='string'||!guid.test(value.assignedAdminId)))return invalid();
 return value as ServiceRequestRow;
}
function detail(value:unknown,type:RequestType):ServiceRequestDetail{
 if(!object(value)||typeof value.content!=='string'||value.content.length>1000||typeof value.resolution!=='string'||value.resolution.length>2000||!Array.isArray(value.attachments)||value.attachments.length>3||!Array.isArray(value.history)||value.history.length>50)return invalid();
 const request=row(value.request,type);
 for(const file of value.attachments){if(!object(file)||!['image','video'].includes(String(file.type))||typeof file.fileName!=='string'||typeof file.storageKey!=='string'||!file.storageKey.startsWith(`service-requests/${request.id}/`)||file.storageKey.includes('..')||!['image/jpeg','image/png','video/mp4'].includes(String(file.contentType))||!integer(file.sizeBytes)||(file.sizeBytes as number)<=0||(file.sizeBytes as number)>10485760)return invalid();}
 for(const event of value.history)if(!object(event)||typeof event.action!=='string'||typeof event.actorName!=='string'||!nullableText(event.note)||!date(event.createdAt))return invalid();
 return {...value,request} as ServiceRequestDetail;
}
export async function listServiceRequests(type:RequestType,query:ServiceRequestQuery,signal?:AbortSignal){
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize),search:query.search,status:query.status,senderType:query.senderType});
 const value=await adminRequest<unknown>(`${route(type)}?${params}`,'GET',undefined,signal);
 if(!object(value)||!Array.isArray(value.items)||value.items.length>50||!['page','pageSize','totalCount','pendingCount','processingCount','resolvedCount','rejectedCount'].every(key=>integer(value[key]))||value.page!==query.page||value.pageSize!==query.pageSize)return invalid();
 const items=value.items.map(item=>row(item,type));if(new Set(items.map(item=>item.id)).size!==items.length)return invalid();
 return {...value,items} as ServiceRequestPage;
}
export async function getServiceRequest(type:RequestType,id:string,signal?:AbortSignal){if(!guid.test(id))return invalid();return detail(await adminRequest(`${route(type)}/${id}`,'GET',undefined,signal),type);}
export async function getRequestAssignees(type:RequestType,signal?:AbortSignal){
 const value=await adminRequest<unknown>(`${route(type)}/assignees`,'GET',undefined,signal);
 if(!Array.isArray(value)||value.some(x=>!object(x)||typeof x.id!=='string'||!guid.test(x.id)||typeof x.name!=='string'))return invalid();return value as RequestAssignee[];
}
export async function claimServiceRequest(type:RequestType,id:string,expectedVersion:string){if(!guid.test(id))return invalid();return detail(await adminRequest(`${route(type)}/${id}/claim`,'POST',{expectedVersion}),type);}
export async function resolveServiceRequest(type:RequestType,id:string,expectedVersion:string,resolution:string){
 if(!guid.test(id))return invalid();if(!resolution.trim()||resolution.length>2000)throw new Error('Vui lòng nhập nội dung xử lý, tối đa 2.000 ký tự.');
 return detail(await adminRequest(`${route(type)}/${id}`,'PATCH',{expectedVersion,status:'resolved',resolution:resolution.trim()}),type);
}
export async function getRequestAttachment(type:RequestType,id:string,index:number,signal?:AbortSignal){
 if(!guid.test(id)||!Number.isInteger(index)||index<0||index>2)return invalid();
 const file=await adminRequest<Blob>(`${route(type)}/${id}/attachments/${index}`,'GET',undefined,signal,'blob');
 if(!['image/jpeg','image/png','video/mp4'].includes(file.type)||file.size<=0||file.size>10485760)return invalid();return file;
}
