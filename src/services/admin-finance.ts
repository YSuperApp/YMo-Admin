import {adminRequest} from './admin-auth';
import {parseSystemWallet,type SystemWalletView} from './admin-system-wallet';
import {parseWithdrawalPage,type WithdrawalPage} from './admin-withdrawals';
import type {Range} from '../constants/dashboard';

export type FinanceMetric={value:string;previousValue:string;changePercent:number|null};
export type FinancePoint={label:string;revenue:string;payments:string;payouts:string;fees:string};
export type FinanceShare={code:'bike'|'car'|'other';amount:string;percent:number|null};
export type FinanceCashflow={customerReceipts:string;driverPayments:string;customerRefunds:string;operatingCosts:string|null;tripNet:string};
export type FinanceCounts={total:number;pending:number;processing:number;completed:number;rejected:number;cancelled:number};
export type AdminFinance={range:Range;fromDate:string;toDate:string;timeZone:string;generatedAt:string;metrics:{platformRevenue:FinanceMetric;customerPayments:FinanceMetric;driverIncome:FinanceMetric;platformFees:FinanceMetric;customerRefunds:FinanceMetric};chart:FinancePoint[];services:FinanceShare[];cashflow:FinanceCashflow;wallet:SystemWalletView;withdrawals:WithdrawalPage;withdrawalCounts:FinanceCounts};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const money=(value:unknown)=>typeof value==='string'&&/^-?(?:0|[1-9]\d{0,27})$/.test(value);
const date=(value:unknown)=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T00:00:00Z'))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;
export function parseFinance(value:unknown):AdminFinance{
 const invalid=()=>Error('Dữ liệu tài chính không hợp lệ. Vui lòng tải lại.');
 if(!object(value)||!['today','week','month'].includes(String(value.range))||!date(value.fromDate)||!date(value.toDate)||String(value.fromDate)>String(value.toDate)||value.timeZone!=='Asia/Ho_Chi_Minh'||typeof value.generatedAt!=='string'||!Number.isFinite(Date.parse(value.generatedAt))||!object(value.metrics))throw invalid();
 for(const key of ['platformRevenue','customerPayments','driverIncome','platformFees','customerRefunds']){const metric=value.metrics[key];if(!object(metric)||!money(metric.value)||!money(metric.previousValue)||metric.changePercent!==null&&(typeof metric.changePercent!=='number'||!Number.isFinite(metric.changePercent)))throw invalid();}
 if(!Array.isArray(value.chart)||value.chart.length!==(value.range==='today'?24:value.range==='week'?7:30))throw invalid();
 for(const point of value.chart)if(!object(point)||typeof point.label!=='string'||!['revenue','payments','payouts','fees'].every(key=>money(point[key])))throw invalid();
 if(!Array.isArray(value.services)||value.services.length!==3||new Set(value.services.map(row=>object(row)?row.code:null)).size!==3)throw invalid();
 for(const row of value.services)if(!object(row)||!['bike','car','other'].includes(String(row.code))||!money(row.amount)||row.percent!==null&&(typeof row.percent!=='number'||!Number.isFinite(row.percent)||row.percent<0||row.percent>100))throw invalid();
 if(!object(value.cashflow)||!['customerReceipts','driverPayments','customerRefunds','tripNet'].every(key=>money((value.cashflow as Record<string,unknown>)[key]))||value.cashflow.operatingCosts!==null&&!money(value.cashflow.operatingCosts))throw invalid();
 if(!object(value.withdrawalCounts)||!['total','pending','processing','completed','rejected','cancelled'].every(key=>Number.isSafeInteger((value.withdrawalCounts as Record<string,unknown>)[key])&&Number((value.withdrawalCounts as Record<string,unknown>)[key])>=0))throw invalid();
 const counts=value.withdrawalCounts;if(['pending','processing','completed','rejected','cancelled'].reduce((sum,key)=>sum+Number(counts[key]),0)!==counts.total)throw invalid();
 return {...value,wallet:parseSystemWallet(value.wallet),withdrawals:parseWithdrawalPage(value.withdrawals)} as AdminFinance;
}
export async function getAdminFinance(range:Range,refunds:boolean,signal?:AbortSignal){
 const query=new URLSearchParams({range,transactions:refunds?'refunds':'recent'});
 return parseFinance(await adminRequest(`finance?${query}`,'GET',undefined,signal));
}
