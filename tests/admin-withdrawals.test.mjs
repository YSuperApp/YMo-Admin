import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import * as dashboard from '../src/constants/dashboard.ts';
const require=createRequire(import.meta.url),ts=require('typescript');
function api(request){const source=readFileSync(new URL('../src/services/admin-withdrawals.ts',import.meta.url),'utf8');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',code)(()=>({adminRequest:request}),exports);return exports;}
const row={id:'1e24cb2c-fb5a-4431-b90d-67484903d521',driverId:'1e24cb2c-fb5a-4431-b90d-67484903d522',driverName:'Nguyễn An',phoneNumber:'0912345678',amount:'999999999999999999',status:'Pending',transferReference:null,note:null,createdAt:'2026-12-30T00:00:00Z',updatedAt:'2026-12-30T00:00:00Z',completedAt:null};
test('withdrawal link is in the finance group',()=>{
 assert.ok(dashboard.navigation.some(x=>x.id==='withdrawals'&&x.title==='Yêu cầu rút tiền'));
 assert.ok(dashboard.navigationGroups.some(x=>x.title==='Tài chính'&&x.sections.includes('withdrawals')));
});
test('list sends server filters and keeps amounts exact beyond JS safe integers',async()=>{
 let route;const client=api(async path=>{route=path;return {items:[row],page:1,pageSize:20,totalCount:1};});
 const result=await client.getAdminWithdrawals({page:1,pageSize:20,search:'Nguyễn',status:'Pending'});
 assert.equal(new URL('http://test/'+route).searchParams.get('status'),'Pending');assert.equal(result.items[0].amount,'999999999999999999');
 assert.equal(client.withdrawalMoney(row.amount),'999.999.999.999.999.999đ');
});
test('list rejects malformed status, duplicate rows and inexact numeric amounts',async()=>{
 for(const items of [[{...row,status:'unknown'}],[{...row,amount:999999999999999999}],[row,row]])
  await assert.rejects(api(async()=>({items,page:1,pageSize:20,totalCount:items.length})).getAdminWithdrawals({page:1,pageSize:20,search:'',status:''}));
});
