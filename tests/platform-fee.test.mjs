import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
function client(request){const source=readFileSync(new URL('../src/services/admin-platform-fee.ts',import.meta.url),'utf8');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',code)(()=>({adminRequest:request}),exports);return exports;}
const policy={version:'1',ratePercent:25,note:'Initial',createdByAdminId:null,createdByName:'Hệ thống',createdAt:'2026-12-30T00:00:00Z'};
test('rate form accepts comma and dot and enforces 0..100 with two decimals',()=>{
 const api=client();for(const text of ['0','100','12.5','18,75'])assert.notEqual(api.parsePlatformFeeRate(text),null);
 for(const text of ['','-1','100.01','1.234','hello','1e2'])assert.equal(api.parsePlatformFeeRate(text),null);
});
test('fee client uses current version and validates history',async()=>{
 const calls=[];const api=client(async(...args)=>{calls.push(args);return {current:policy,history:[policy]};});
 assert.equal((await api.getPlatformFee()).current.ratePercent,25);
 await api.changePlatformFee('1',18.75,'Policy update');assert.deepEqual(calls[1].slice(0,3),['platform-fee','POST',{expectedVersion:'1',ratePercent:18.75,note:'Policy update'}]);
 await assert.rejects(client(async()=>({current:{...policy,ratePercent:101},history:[policy]})).getPlatformFee());
 await assert.rejects(client(async()=>({current:policy,history:[]})).getPlatformFee());
});
