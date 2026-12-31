import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
function client(request){const cache={};function load(name){if(name==='admin-auth')return {adminRequest:request};if(cache[name])return cache[name];const exports={};cache[name]=exports;const code=ts.transpileModule(readFileSync(new URL(`../src/services/${name}.ts`,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;new Function('require','exports',code)(dep=>load(dep.replace('./','')),exports);return exports;}return load('admin-finance');}
const fixture=(range='today')=>{
 const metric={value:'999999999999999999',previousValue:'0',changePercent:null};
 return {range,fromDate:range==='today'?'2026-12-31':'2026-12-25',toDate:'2026-12-31',timeZone:'Asia/Ho_Chi_Minh',generatedAt:'2026-12-31T08:00:00Z',metrics:Object.fromEntries(['platformRevenue','customerPayments','driverIncome','platformFees','customerRefunds'].map(key=>[key,{...metric}])),chart:Array.from({length:range==='today'?24:7},(_,index)=>({label:String(index),revenue:'0',payments:'0',payouts:'0',fees:'0'})),services:[{code:'bike',amount:metric.value,percent:100},{code:'car',amount:'0',percent:0},{code:'other',amount:'0',percent:0}],cashflow:{customerReceipts:'0',driverPayments:'0',customerRefunds:'0',operatingCosts:null,tripNet:'0'},wallet:{balance:'0',tripHeldBalance:'0',totalPlatformFees:'0',updatedAt:'2026-12-31T08:00:00Z',page:1,pageSize:50,totalCount:0,items:[]},withdrawals:{items:[],page:1,pageSize:50,totalCount:0},withdrawalCounts:{total:0,pending:0,processing:0,completed:0,rejected:0,cancelled:0}};
};
test('finance uses a single authenticated snapshot API and preserves exact money and cancellation',async()=>{
 const calls=[],signal=new AbortController().signal,api=client(async(...args)=>{calls.push(args);return fixture('week');});
 const result=await api.getAdminFinance('week',true,signal);assert.equal(result.metrics.platformRevenue.value,'999999999999999999');
 assert.equal(calls.length,1);assert.equal(calls[0][0],'finance?range=week&transactions=refunds');assert.equal(calls[0][1],'GET');assert.equal(calls[0][3],signal);
});
test('finance rejects rounded money, malformed periods, chart data and inconsistent counts',()=>{
 const api=client();
 for(const change of [value=>value.metrics.platformRevenue.value=100,value=>value.fromDate='2026-02-30',value=>value.chart.pop(),value=>value.chart[0].payments=1,value=>value.withdrawalCounts.total=1,value=>value.services[1].code='bike',value=>value.wallet.balance='-1']){
  const value=fixture();change(value);assert.throws(()=>api.parseFinance(value));
 }
 assert.equal(api.parseFinance(fixture()).cashflow.operatingCosts,null);
});
