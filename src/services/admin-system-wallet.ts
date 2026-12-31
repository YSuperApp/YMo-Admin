import {adminRequest} from './admin-auth';

export const walletTypes={TripPaymentHeld:'Nhận tiền tạm giữ',TripPayout:'Thanh toán cho tài xế',PlatformFee:'Thu phí nền tảng',CustomerRefund:'Hoàn tiền khách',Reversal:'Đảo giao dịch'} as const;
export type WalletType=keyof typeof walletTypes;
export type WalletQuery={page:number;pageSize:number;type:WalletType|'';fromDate?:string;toDate?:string;status?:'posted'|''};
export type WalletEntry={id:string;sequence:string;type:WalletType;balanceChange:string;tripHeldChange:string;balanceAfter:string;tripHeldBalanceAfter:string;tripId:string;tripCode:string;tripPaymentId:string|null;driverWalletTransactionId:string|null;description:string;createdAt:string};
export type SystemWalletView={balance:string;tripHeldBalance:string;totalPlatformFees:string;updatedAt:string;page:number;pageSize:number;totalCount:number;items:WalletEntry[]};
const money=(value:unknown):value is string=>typeof value==='string'&&/^-?(?:0|[1-9]\d{0,17})$/.test(value);
const nonnegative=(value:unknown):value is string=>money(value)&&!value.startsWith('-');
const date=(value:unknown)=>typeof value==='string'&&Number.isFinite(Date.parse(value));
const uuid=(value:unknown)=>typeof value==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
export function parseSystemWallet(value:unknown):SystemWalletView{
 const invalid=()=>Error('Dữ liệu ví hệ thống không hợp lệ. Vui lòng tải lại.');
 if(!value||typeof value!=='object')throw invalid();
 const row=value as Record<string,unknown>;
 if(!nonnegative(row.balance)||!nonnegative(row.tripHeldBalance)||!nonnegative(row.totalPlatformFees)||!date(row.updatedAt)||!Number.isSafeInteger(row.page)||Number(row.page)<1||![20,50].includes(Number(row.pageSize))||!Number.isSafeInteger(row.totalCount)||Number(row.totalCount)<0||!Array.isArray(row.items)||row.items.length>Number(row.pageSize)||row.items.length>Number(row.totalCount))throw invalid();
 for(const item of row.items){
  if(!item||typeof item!=='object'||!uuid(item.id)||typeof item.sequence!=='string'||!/^\d{1,19}$/.test(item.sequence)||typeof item.type!=='string'||!Object.hasOwn(walletTypes,item.type)||!money(item.balanceChange)||!money(item.tripHeldChange)||!nonnegative(item.balanceAfter)||!nonnegative(item.tripHeldBalanceAfter)||!uuid(item.tripId)||typeof item.tripCode!=='string'||typeof item.description!=='string'||!date(item.createdAt)||item.tripPaymentId!==null&&!uuid(item.tripPaymentId)||item.driverWalletTransactionId!==null&&!uuid(item.driverWalletTransactionId))throw invalid();
 }
 return row as SystemWalletView;
}
export async function getSystemWallet(query:WalletQuery,signal?:AbortSignal):Promise<SystemWalletView>{
 const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize)});if(query.type)params.set('type',query.type);
 if(query.fromDate)params.set('fromDate',query.fromDate);if(query.toDate)params.set('toDate',query.toDate);if(query.status)params.set('status',query.status);
 return parseSystemWallet(await adminRequest(`system-wallet?${params}`,'GET',undefined,signal));
}
export function walletMoney(value:string){return new Intl.NumberFormat('vi-VN').format(BigInt(value))+' ₫';}
