import test from 'node:test';
import assert from 'node:assert/strict';
import {adminLanding} from '../src/utils/admin-navigation.ts';
import {adminRequest} from '../src/services/admin-auth.ts';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as dashboard from '../src/constants/dashboard.ts';

test('staff enter only the driver module their permission grants',()=>{
 assert.equal(adminLanding({isSuperAdmin:true,permissions:[]}),'/dashboard');
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['drivers.view']}),'/drivers');
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['drivers.office.register']}),'/driver-registration');
});

test('sidebar groups related links and hides groups with no permitted items',()=>{
 const require=createRequire(import.meta.url),React=require('react'),native=require('react-native-web'),ts=require('typescript');
 const {renderToStaticMarkup}=require('react-dom/server');
 const source=readFileSync(new URL('../src/components/dashboard/admin-shell.tsx',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 let user={isSuperAdmin:false,permissions:['drivers.office.register']};const exports={};
 new Function('require','exports',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react-native')return native;
  if(name==='expo-linear-gradient')return {LinearGradient:native.View};
  if(name.endsWith('/dashboard'))return dashboard;
  if(name.endsWith('/theme'))return {colors:{navy:'#0C1437'},fonts:{}};
  if(name.endsWith('/auth-context'))return {useAuth:()=>({session:{user}})};
  return new Proxy({},{get:()=>()=>null});
 },exports);
 const render=()=>renderToStaticMarkup(React.createElement(exports.Sidebar,{active:'driver-registration',onNavigate(){},width:240}));
 let html=render();
 assert.ok(html.includes('>Tài xế<'));assert.ok(html.includes('aria-label="Tạo mới tài xế"'));
 assert.ok(!html.includes('aria-label="Quản lý tài xế"'));assert.ok(!html.includes('>Kinh doanh<'));
 user={isSuperAdmin:false,permissions:[]};html=render();assert.ok(!html.includes('>Tài xế<'));
 user={isSuperAdmin:false,permissions:['consultations.manage']};html=render();assert.ok(html.includes('aria-label="Tư vấn"'));assert.ok(!html.includes('aria-label="Quản lý tài xế"'));assert.ok(html.includes('>Chăm sóc khách hàng<'));
 user={isSuperAdmin:true,permissions:[]};html=render();
 for(const label of ['Điều hành','Tài xế','Khách hàng','Chăm sóc khách hàng','Kinh doanh','Hệ thống'])assert.ok(html.includes('>'+label+'<'));
 for(const label of ['Hỗ trợ','Khiếu nại','Tư vấn'])assert.ok(html.includes('aria-label="'+label+'"'));
 assert.ok(!html.includes('Hỗ trợ &amp; Khiếu nại'));
 assert.deepEqual(dashboard.navigationGroups.find(group=>group.id==='customer-care').sections,['support','complaints','consultation']);
 assert.deepEqual(dashboard.navigationGroups.find(group=>group.id==='customers').sections,['customers']);
 assert.ok(html.includes('aria-label="Quản lý tài xế"'));assert.ok(html.includes('aria-pressed="true"'));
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
