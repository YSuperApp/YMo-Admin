import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {adminLanding} from '../src/utils/admin-navigation.ts';
const require=createRequire(import.meta.url),ts=require('typescript');
function api(request){const source=readFileSync(new URL('../src/services/admin-service-requests.ts',import.meta.url),'utf8');const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',js)(()=>({adminRequest:request}),exports);return exports;}
const id='11111111-1111-4111-8111-111111111111';
const row={id,requestType:'support',senderType:'customer',senderName:'Nguyễn An',tripId:null,tripCode:null,topic:'payment-help',status:'pending',assignedAdminId:null,assignedAdminName:null,version:'1',createdAt:'2026-12-31T00:00:00Z',updatedAt:'2026-12-31T00:00:00Z',resolvedAt:null};
const page={items:[row],page:1,pageSize:20,totalCount:1,pendingCount:1,processingCount:0,resolvedCount:0,rejectedCount:0};
test('staff enter the support or complaint module their permission grants',()=>{
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['support.manage']}),'/support');
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['complaints.manage']}),'/complaints');
});
test('lists use explicit request type and server filters, rejecting cross-type responses',async()=>{
 let path;const client=api(async p=>{path=p;return page;});
 await client.listServiceRequests('support',{page:1,pageSize:20,status:'pending',senderType:'customer',search:'An'});
 assert(path.startsWith('service-requests/support?'));assert.equal(new URL('https://fixture/'+path).searchParams.get('senderType'),'customer');
 await assert.rejects(api(async()=>page).listServiceRequests('complaint',{page:1,pageSize:20,status:'',senderType:'',search:''}));
 await assert.rejects(api(async()=>({...page,items:[{...row,status:'unknown'}]})).listServiceRequests('support',{page:1,pageSize:20,status:'',senderType:'',search:''}));
});
test('claim and update retain optimistic version and isolate request type',async()=>{
 const calls=[];const client=api(async(...args)=>{calls.push(args);return {request:row,content:'Nội dung hỗ trợ',attachments:[],resolution:'',history:[]};});
 await client.claimServiceRequest('support',id,'1');await client.resolveServiceRequest('support',id,'2','Đã xử lý');
 assert.equal(calls[0][0],`service-requests/support/${id}/claim`);assert.deepEqual(calls[0][2],{expectedVersion:'1'});assert.equal(calls[1][1],'PATCH');assert.deepEqual(calls[1][2],{expectedVersion:'2',status:'resolved',resolution:'Đã xử lý'});
});
test('completion requires nonempty processing content before sending',async()=>{
 let calls=0;const client=api(async()=>{calls++;});
 await assert.rejects(client.resolveServiceRequest('support',id,'2','   '));await assert.rejects(client.resolveServiceRequest('support',id,'2','a'.repeat(2001)));assert.equal(calls,0);
});
test('evidence is fetched by authenticated request ID/index rather than a public storage URL',async()=>{
 let args;const client=api(async(...input)=>{args=input;return new Blob(['fixture'],{type:'image/png'});});
 await client.getRequestAttachment('support',id,0);assert.equal(args[0],`service-requests/support/${id}/attachments/0`);assert.equal(args[4],'blob');
 await assert.rejects(client.getRequestAttachment('support',id,3));await assert.rejects(api(async()=>new Blob(['<svg>'],{type:'image/svg+xml'})).getRequestAttachment('support',id,0));
});
