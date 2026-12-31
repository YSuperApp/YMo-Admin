import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
function client(request){const code=ts.transpileModule(readFileSync(new URL('../src/services/admin-system-wallet.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',code)(()=>({adminRequest:request}),exports);return exports;}
const page={balance:'999999999999999999',tripHeldBalance:'0',totalPlatformFees:'999999999999999999',updatedAt:'2026-12-31T01:00:00Z',page:1,pageSize:20,totalCount:0,items:[]};
test('system wallet reads filtered real API and retains exact money strings',async()=>{
 const calls=[];const api=client(async(...args)=>{calls.push(args);return page;});
 const result=await api.getSystemWallet({page:1,pageSize:20,type:'PlatformFee'});
 assert.equal(result.balance,page.balance);assert.match(calls[0][0],/^system-wallet\?/);assert.match(calls[0][0],/type=PlatformFee/);assert.equal(calls[0][1],'GET');
 assert.equal(api.walletMoney('999999999999999999'),'999.999.999.999.999.999 ₫');
 await api.getSystemWallet({page:1,pageSize:20,type:'',fromDate:'2026-12-01',toDate:'2026-12-31',status:'posted'});
 assert.match(calls[1][0],/fromDate=2026-12-01/);assert.match(calls[1][0],/toDate=2026-12-31/);assert.match(calls[1][0],/status=posted/);
});
test('system wallet rejects malformed balances and ledger instead of showing fabricated numbers',async()=>{
 for(const bad of [{...page,balance:100},{...page,tripHeldBalance:'-1'},{...page,balance:'1.5'},{...page,items:[{}]},{...page,pageSize:0}])await assert.rejects(client(async()=>bad).getSystemWallet({page:1,pageSize:20,type:''}));
});
