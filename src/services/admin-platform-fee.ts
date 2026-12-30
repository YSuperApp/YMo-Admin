import {adminRequest} from './admin-auth';

export type PlatformFeePolicy={version:string;ratePercent:number;note:string;createdByAdminId:string|null;createdByName:string;createdAt:string};
export type PlatformFeeSettings={current:PlatformFeePolicy;history:PlatformFeePolicy[]};
export function parsePlatformFeeRate(text:string):number|null{
 const normalized=text.trim().replace(',','.');
 if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(normalized))return null;
 const value=Number(normalized);return value>=0&&value<=100?value:null;
}
function policy(value:unknown):PlatformFeePolicy{
 if(!value||typeof value!=='object')throw Error('Cấu hình phí nền tảng không hợp lệ.');
 const row=value as Record<string,unknown>;
 if(typeof row.version!=='string'||!/^[1-9]\d{0,18}$/.test(row.version)||typeof row.ratePercent!=='number'||!Number.isFinite(row.ratePercent)||row.ratePercent<0||row.ratePercent>100||Math.abs(row.ratePercent*100-Math.round(row.ratePercent*100))>1e-7||typeof row.note!=='string'||row.note.length>500||typeof row.createdByName!=='string'||row.createdByAdminId!==null&&(typeof row.createdByAdminId!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(row.createdByAdminId))||typeof row.createdAt!=='string'||!Number.isFinite(Date.parse(row.createdAt)))throw Error('Cấu hình phí nền tảng không hợp lệ.');
 return row as PlatformFeePolicy;
}
function settings(value:unknown):PlatformFeeSettings{
 if(!value||typeof value!=='object'||!('history'in value)||!Array.isArray(value.history)||!value.history.length||value.history.length>20||!('current'in value))throw Error('Lịch sử cấu hình phí không hợp lệ.');
 const current=policy(value.current),history=value.history.map(policy);
 if(history[0].version!==current.version||history[0].ratePercent!==current.ratePercent||new Set(history.map(x=>x.version)).size!==history.length)throw Error('Phiên bản phí nền tảng không hợp lệ.');
 return {current,history};
}
export async function getPlatformFee(signal?:AbortSignal):Promise<PlatformFeeSettings>{return settings(await adminRequest('platform-fee','GET',undefined,signal));}
export async function changePlatformFee(expectedVersion:string,ratePercent:number,note:string):Promise<PlatformFeeSettings>{return settings(await adminRequest('platform-fee','POST',{expectedVersion,ratePercent,note}));}
