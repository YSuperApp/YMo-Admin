import {adminRequest} from './admin-auth';

export const withdrawalStatuses={Pending:'Chờ xử lý',Processing:'Đang xử lý',Completed:'Đã chuyển tiền',Rejected:'Từ chối',Cancelled:'Đã hủy'} as const;
export type WithdrawalStatus=keyof typeof withdrawalStatuses;
export type AdminWithdrawal={id:string;driverId:string;driverName:string;phoneNumber:string|null;amount:string;status:WithdrawalStatus;transferReference:string|null;note:string|null;createdAt:string;updatedAt:string;completedAt:string|null};
export type WithdrawalQuery={page:number;pageSize:number;search:string;status:string};
export type WithdrawalPage={items:AdminWithdrawal[];page:number;pageSize:number;totalCount:number};
export type WithdrawalBank={id:string;bankCode:string;bankName:string;accountNumber:string;accountHolderName:string;updatedAt:string};
export type WithdrawalDetail={request:AdminWithdrawal;bank:WithdrawalBank|null;qrPayload:string|null;qrUnavailableReason:string|null;paymentContent:string;handledByAdminId:string|null;handledByName:string|null;canProcess:boolean;proofKey:string|null};
export type CompleteWithdrawal={proofKey:string;bankId:string;bankUpdatedAt:string;transferReference:string};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const uuid=(value:unknown)=>typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const date=(value:unknown)=>typeof value==='string'&&Number.isFinite(Date.parse(value));
export function withdrawalMoney(amount:string){return BigInt(amount).toLocaleString('vi-VN')+'đ';}
export async function getAdminWithdrawals(query:WithdrawalQuery,signal?:AbortSignal):Promise<WithdrawalPage>{
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize)});
 if(query.search.trim())params.set('search',query.search.trim());if(query.status)params.set('status',query.status);
 return parseWithdrawalPage(await adminRequest<unknown>('withdrawals?'+params,'GET',undefined,signal));
}
export function parseWithdrawalPage(result:unknown):WithdrawalPage{
 if(!object(result)||!Array.isArray(result.items)||!Number.isSafeInteger(result.page)||Number(result.page)<1||!Number.isSafeInteger(result.pageSize)||Number(result.pageSize)<1||Number(result.pageSize)>50||!Number.isSafeInteger(result.totalCount)||Number(result.totalCount)<result.items.length||result.items.length>Number(result.pageSize))throw Error('Danh sách rút tiền không hợp lệ.');
 const ids=new Set<string>();
 for(const row of result.items){
  if(!object(row)||!uuid(row.id)||ids.has(String(row.id))||!uuid(row.driverId)||typeof row.driverName!=='string'||row.driverName.length>1000||row.phoneNumber!==null&&typeof row.phoneNumber!=='string'||typeof row.amount!=='string'||!/^[1-9]\d{0,17}$/.test(row.amount)||typeof row.status!=='string'||!Object.hasOwn(withdrawalStatuses,row.status)||!date(row.createdAt)||!date(row.updatedAt)||row.completedAt!==null&&!date(row.completedAt))throw Error('Thông tin yêu cầu rút tiền không hợp lệ.');
  for(const key of ['transferReference','note'])if(row[key]!==null&&typeof row[key]!=='string')throw Error('Chi tiết yêu cầu rút tiền không hợp lệ.');
  ids.add(String(row.id));
 }
 return result as WithdrawalPage;
}

function parseDetail(value:unknown):WithdrawalDetail{
 if(!object(value)||!object(value.request))throw Error('Chi tiết yêu cầu không hợp lệ.');
 const row=value.request;
 if(!uuid(row.id)||!uuid(row.driverId)||typeof row.driverName!=='string'||row.phoneNumber!==null&&typeof row.phoneNumber!=='string'||typeof row.amount!=='string'||!/^[1-9]\d{0,17}$/.test(row.amount)||typeof row.status!=='string'||!Object.hasOwn(withdrawalStatuses,row.status)||!date(row.createdAt)||!date(row.updatedAt)||row.completedAt!==null&&!date(row.completedAt))throw Error('Chi tiết yêu cầu không hợp lệ.');
 for(const key of ['transferReference','note'])if(row[key]!==null&&typeof row[key]!=='string')throw Error('Chi tiết yêu cầu không hợp lệ.');
 if(typeof value.canProcess!=='boolean'||value.handledByAdminId!==null&&!uuid(value.handledByAdminId)||value.handledByName!==null&&typeof value.handledByName!=='string'||typeof value.paymentContent!=='string')throw Error('Thông tin xử lý không hợp lệ.');
 for(const key of ['qrPayload','qrUnavailableReason','proofKey'])if(value[key]!==null&&typeof value[key]!=='string')throw Error('Thông tin chuyển khoản không hợp lệ.');
 if(value.bank!==null){const b=value.bank;if(!object(b)||!uuid(b.id)||typeof b.bankCode!=='string'||typeof b.bankName!=='string'||typeof b.accountNumber!=='string'||!/^\d{1,50}$/.test(b.accountNumber)||typeof b.accountHolderName!=='string'||!date(b.updatedAt))throw Error('Ngân hàng thụ hưởng không hợp lệ.');}
 if(value.proofKey!==null&&(typeof value.proofKey!=='string'||!value.proofKey.startsWith(`drivers/${row.driverId}/withdrawals/${String(row.id).replaceAll('-','')}/`)))throw Error('Ảnh chuyển khoản không hợp lệ.');
 return value as WithdrawalDetail;
}
export async function getWithdrawalDetail(id:string,signal?:AbortSignal){return parseDetail(await adminRequest(`withdrawals/${encodeURIComponent(id)}`,'GET',undefined,signal));}
export async function acceptWithdrawal(id:string){return parseDetail(await adminRequest(`withdrawals/${encodeURIComponent(id)}/accept`,'POST',{}));}
export async function rejectWithdrawal(id:string,reason:string){return parseDetail(await adminRequest(`withdrawals/${encodeURIComponent(id)}/reject`,'POST',{reason}));}
export async function completeWithdrawal(id:string,input:CompleteWithdrawal){return parseDetail(await adminRequest(`withdrawals/${encodeURIComponent(id)}/complete`,'POST',input));}
export async function uploadWithdrawalProof(id:string,file:File){const body=new FormData();body.append('file',file);return parseDetail(await adminRequest(`withdrawals/${encodeURIComponent(id)}/proof`,'POST',body));}
export function getWithdrawalProof(id:string,signal?:AbortSignal){return adminRequest<Blob>(`withdrawals/${encodeURIComponent(id)}/proof`,'GET',undefined,signal,'blob');}
