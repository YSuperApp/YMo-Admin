import test from 'node:test';
import assert from 'node:assert/strict';
import {adminLanding} from '../src/utils/admin-navigation.ts';
import {adminRequest} from '../src/services/admin-auth.ts';

test('staff enter only the driver module their permission grants',()=>{
 assert.equal(adminLanding({isSuperAdmin:true,permissions:[]}),'/dashboard');
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['drivers.view']}),'/drivers');
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['drivers.office.register']}),'/driver-registration');
});
test('private file transport preserves browser multipart boundaries and cookie authentication',async()=>{
 const original=globalThis.fetch,base=process.env.EXPO_PUBLIC_API_URL;let seen;
 process.env.EXPO_PUBLIC_API_URL='http://localhost:18090';
 globalThis.fetch=async(url,options)=>{seen={url,options};return new Response(JSON.stringify({key:'fixture'}),{status:200,headers:{'Content-Type':'application/json'}});};
 try{const body=new FormData();body.append('file',new Blob(['fixture'],{type:'image/png'}),'paper.png');await adminRequest('drivers/fixture/files','POST',body);
  assert.equal(seen.options.body,body);assert.equal(seen.options.credentials,'include');assert.equal(seen.options.headers['X-YMo-Admin-Client'],'web');assert.ok(!('Content-Type' in seen.options.headers));
  globalThis.fetch=async()=>new Response(new Blob(['fixture'],{type:'application/pdf'}));
  const result=await adminRequest('drivers/fixture/files','GET',undefined,undefined,'blob');assert.ok(result instanceof Blob);assert.equal(await result.text(),'fixture');
 }finally{globalThis.fetch=original;if(base===undefined)delete process.env.EXPO_PUBLIC_API_URL;else process.env.EXPO_PUBLIC_API_URL=base;}
});
