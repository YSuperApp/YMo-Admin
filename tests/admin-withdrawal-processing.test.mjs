import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
function api(request){const source=readFileSync(new URL('../src/services/admin-withdrawals.ts',import.meta.url),'utf8');const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',output)(()=>({adminRequest:request}),exports);return exports;}
const id='1e24cb2c-fb5a-4431-b90d-67484903d521';
const row={id,driverId:id,driverName:'Driver',phoneNumber:'0912345678',amount:'100000',status:'Processing',transferReference:null,note:null,createdAt:'2026-12-30T00:00:00Z',updatedAt:'2026-12-30T00:00:00Z',completedAt:null};
const detail={request:row,bank:{id,bankCode:'VCB',bankName:'Vietcombank',accountNumber:'1234567890',accountHolderName:'NGUYEN AN',updatedAt:row.updatedAt},qrPayload:'000201TEST',qrUnavailableReason:null,paymentContent:'YMO123',handledByAdminId:id,handledByName:'Admin',canProcess:true,proofKey:null};
test('processing APIs use explicit accept/reject/complete endpoints and preserve required inputs',async()=>{
 const calls=[];const client=api(async(...args)=>{calls.push(args);return detail;});
 await client.acceptWithdrawal(id);await client.rejectWithdrawal(id,'Sai thông tin');await client.completeWithdrawal(id,{proofKey:'proof',bankId:id,bankUpdatedAt:row.updatedAt,transferReference:'BANK-REF'});
 assert.equal(calls[0][0],`withdrawals/${id}/accept`);assert.deepEqual(calls[1].slice(0,3),[`withdrawals/${id}/reject`,'POST',{reason:'Sai thông tin'}]);assert.equal(calls[2][2].transferReference,'BANK-REF');
});
test('details reject unknown bank shapes or invalid handling permissions',async()=>{
 await assert.rejects(api(async()=>({...detail,bank:{...detail.bank,accountNumber:'http://example.test'}})).getWithdrawalDetail(id));
 await assert.rejects(api(async()=>({...detail,canProcess:'yes'})).getWithdrawalDetail(id));
});
test('details buttons navigate to a dedicated page',()=>{const source=readFileSync(new URL('../src/features/withdrawals/withdrawals-workspace.tsx',import.meta.url),'utf8');assert.match(source,/withdrawals\/\[id\]/);});

function screen(initial,{uploadFails=false}={}){
 const React=require('react'),slots=[];let cursor=0;const calls=[];
 const source=readFileSync(new URL('../src/features/withdrawals/withdrawal-details-workspace.tsx',import.meta.url),'utf8');const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};
 new Function('require','exports',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);if(name==='react')return {...React,useEffect(){},useId:()=> 'proof-file',useRef:()=>({current:null}),useState(value){const i=cursor++;if(!(i in slots))slots[i]=value===null?initial:value===true?false:value;return [slots[i],next=>{slots[i]=typeof next==='function'?next(slots[i]):next;}];}};
  if(name==='react-native')return {View:'View',Text:'Text',TextInput:'TextInput',ScrollView:'ScrollView',ActivityIndicator:'ActivityIndicator',Platform:{OS:'web'},StyleSheet:{create:x=>x},useWindowDimensions:()=>({width:1440})};
  if(name==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView'};if(name==='expo-router')return {router:{push(){}}};
  if(name.endsWith('/auth-context'))return {useAuth:()=>({session:{user:{id,isSuperAdmin:true,fullName:'Admin',email:'admin@example.test'}}})};
  if(name.endsWith('/theme'))return {colors:{},fonts:{}};
  if(name.endsWith('/admin-withdrawals'))return {withdrawalMoney:amount=>amount+'đ',rejectWithdrawal:async(...args)=>{calls.push(['reject',...args]);return {...initial,request:{...initial.request,status:'Rejected'}};},uploadWithdrawalProof:async()=>{if(uploadFails)throw Error('Tải ảnh thất bại');return {...initial,proofKey:`drivers/${id}/withdrawals/${id.replaceAll('-','')}/123456781234123412341234567890ab.png`};},completeWithdrawal:async(...args)=>{calls.push(['complete',...args]);return {...initial,request:{...initial.request,status:'Completed'},canProcess:false};},acceptWithdrawal:async()=>initial};
  return new Proxy({},{get:(_,key)=>String(key)});
 },exports);
 let nodes=[];function walk(node){if(!node||typeof node!=='object')return;nodes.push(node);const children=node.props?.children;for(const child of Array.isArray(children)?children:[children])Array.isArray(child)?child.forEach(walk):walk(child);}
 return {calls,render(){cursor=0;nodes=[];walk(exports.WithdrawalDetailsWorkspace({id}));return nodes;}};
}
test('rejection requires a reason before confirmation',async()=>{
 const h=screen({...detail,request:{...row,status:'Pending'},bank:null,canProcess:false});let nodes=h.render();nodes.find(x=>x.type==='TableButton'&&x.props.label==='Từ chối').props.onPress();nodes=h.render();assert.equal(nodes.find(x=>x.props?.label==='Xác nhận từ chối').props.disabled,true);
 nodes.find(x=>x.props?.accessibilityLabel==='Lý do từ chối yêu cầu rút tiền').props.onChangeText('Sai thông tin');nodes=h.render();const confirm=nodes.find(x=>x.props?.label==='Xác nhận từ chối');assert.equal(confirm.props.disabled,false);confirm.props.onPress();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(h.calls[0],['reject',id,'Sai thông tin']);
});
test('completion is disabled until proof upload succeeds and includes the displayed bank',async()=>{
 const h=screen(detail);let nodes=h.render();assert.equal(nodes.find(x=>x.props?.label==='Xác nhận chuyển khoản').props.disabled,true);
 const input=nodes.find(x=>x.type==='input');input.props.onChange({currentTarget:{files:[{name:'proof.png',size:1024}],value:'proof.png'}});await new Promise(resolve=>setImmediate(resolve));nodes=h.render();assert.equal(nodes.find(x=>x.props?.label==='Xác nhận chuyển khoản').props.disabled,false);
 nodes.find(x=>x.props?.accessibilityLabel==='Mã giao dịch ngân hàng').props.onChangeText('BANK-REF');nodes=h.render();nodes.find(x=>x.props?.label==='Xác nhận chuyển khoản').props.onPress();await new Promise(resolve=>setImmediate(resolve));assert.equal(h.calls[0][0],'complete');assert.equal(h.calls[0][2].bankId,id);assert.equal(h.calls[0][2].transferReference,'BANK-REF');assert.ok(!h.render().some(x=>x.props?.label==='Xác nhận chuyển khoản'));
});

test('failed proof upload leaves transfer confirmation disabled',async()=>{
 const h=screen(detail,{uploadFails:true});let nodes=h.render();nodes.find(x=>x.type==='input').props.onChange({currentTarget:{files:[{name:'proof.png',size:1024}],value:'proof.png'}});await new Promise(resolve=>setImmediate(resolve));nodes=h.render();assert.equal(nodes.find(x=>x.props?.label==='Xác nhận chuyển khoản').props.disabled,true);assert.ok(nodes.some(x=>x.props?.accessibilityRole==='alert'&&x.props.children==='Tải ảnh thất bại'));
});

function listScreen({width=1440,status='Pending',rejectFails=false,acceptWait}={}){
 const React=require('react'),slots=[],calls=[];let cursor=0,current={...row,status};const exports={};
 const source=readFileSync(new URL('../src/features/withdrawals/withdrawals-workspace.tsx',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {...React,useRef:()=>({current:false}),useState(value){const i=cursor++;if(!(i in slots))slots[i]=value;return [slots[i],next=>{slots[i]=typeof next==='function'?next(slots[i]):next;}];}};
  if(name==='react-native')return {View:'View',Text:'Text',TextInput:'TextInput',ScrollView:'ScrollView',StyleSheet:{create:x=>x},useWindowDimensions:()=>({width})};
  if(name==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView'};
  if(name==='expo-router')return {router:{push:value=>calls.push(['navigate',value])}};
  if(name.endsWith('/auth-context'))return {useAuth:()=>({session:{user:{id,isSuperAdmin:true,fullName:'Admin'}}})};
  if(name.endsWith('/theme'))return {colors:{},fonts:{}};
  if(name.endsWith('/use-admin-withdrawals'))return {useAdminWithdrawals:()=>({data:{items:[current],totalCount:1},loading:false,error:'',reload(){},updateRequest(value){current=value;}})};
  if(name.endsWith('/admin-withdrawals'))return {withdrawalMoney:x=>x+'đ',withdrawalStatuses:{Pending:'Chờ xử lý',Processing:'Đang xử lý'},acceptWithdrawal:async request=>{calls.push(['accept',request]);if(acceptWait)await acceptWait;return {...detail,request:{...current,status:'Processing'}};},rejectWithdrawal:async(request,reason)=>{calls.push(['reject',request,reason]);if(rejectFails)throw Error('Yêu cầu đã thay đổi');return {...detail,request:{...current,status:'Rejected',note:reason}};}};
  return new Proxy({},{get:(_,key)=>String(key)});
 },exports);
 function walk(node,nodes){if(!node||typeof node!=='object')return;nodes.push(node);for(const child of [node.props?.children].flat(Infinity))walk(child,nodes);}
 return {calls,render(){cursor=0;const nodes=[];walk(exports.WithdrawalsWorkspace(),nodes);return nodes;}};
}

for(const width of [390,1440])test(`pending list actions become only Details after accept at ${width}px`,async()=>{
 const h=listScreen({width});let nodes=h.render();assert.ok(nodes.some(x=>x.props?.label==='Từ chối'));assert.ok(!nodes.some(x=>x.props?.label==='Chi tiết'));
 nodes.find(x=>x.props?.label==='Chấp nhận').props.onPress();await new Promise(resolve=>setImmediate(resolve));nodes=h.render();assert.ok(!nodes.some(x=>['Chấp nhận','Từ chối'].includes(x.props?.label)));assert.ok(!nodes.some(x=>x.props?.accessibilityLiveRegion==='polite'&&typeof x.props.children==='string'&&x.props.children.startsWith('Đã chấp nhận')));nodes.find(x=>x.props?.label==='Chi tiết').props.onPress();assert.equal(h.calls[1][1].pathname,'/withdrawals/[id]');
});

test('list rejection popup validates reason, preserves failures, and cancels without mutation',async()=>{
 const h=listScreen({rejectFails:true});let nodes=h.render();nodes.find(x=>x.props?.label==='Từ chối').props.onPress();nodes=h.render();assert.equal(nodes.find(x=>x.type==='DetailPanel').props.title,'Từ chối yêu cầu rút tiền');assert.equal(nodes.find(x=>x.props?.label==='Xác nhận từ chối').props.disabled,true);
 nodes.find(x=>x.props?.accessibilityLabel==='Lý do từ chối yêu cầu rút tiền').props.onChangeText('   ');assert.equal(h.render().find(x=>x.props?.label==='Xác nhận từ chối').props.disabled,true);
 h.render().find(x=>x.props?.accessibilityLabel==='Lý do từ chối yêu cầu rút tiền').props.onChangeText(' Sai thông tin ');nodes=h.render();nodes.find(x=>x.props?.label==='Xác nhận từ chối').props.onPress();await new Promise(resolve=>setImmediate(resolve));nodes=h.render();assert.deepEqual(h.calls,[['reject',id,'Sai thông tin']]);assert.equal(nodes.find(x=>x.props?.accessibilityLabel==='Lý do từ chối yêu cầu rút tiền').props.value,' Sai thông tin ');assert.ok(nodes.some(x=>x.props?.accessibilityRole==='alert'&&x.props.children==='Yêu cầu đã thay đổi'));nodes.find(x=>x.props?.label==='Hủy').props.onPress();assert.ok(!h.render().find(x=>x.type==='DetailPanel').props.title);
});

test('double acceptance while pending does not submit two mutations',async()=>{
 let finish;const h=listScreen({acceptWait:new Promise(resolve=>{finish=resolve;})});const accept=h.render().find(x=>x.props?.label==='Chấp nhận');accept.props.onPress();accept.props.onPress();assert.equal(h.calls.length,1);finish();await new Promise(resolve=>setImmediate(resolve));
});

test('confirmed list rejection leaves a terminal request with only Details',async()=>{
 const h=listScreen();h.render().find(x=>x.props?.label==='Từ chối').props.onPress();let nodes=h.render();nodes.find(x=>x.props?.label==='Xác nhận từ chối').props.onPress();assert.equal(h.calls.length,0);
 nodes.find(x=>x.props?.accessibilityLabel==='Lý do từ chối yêu cầu rút tiền').props.onChangeText('Không hợp lệ');h.render().find(x=>x.props?.label==='Xác nhận từ chối').props.onPress();await new Promise(resolve=>setImmediate(resolve));nodes=h.render();assert.ok(nodes.some(x=>x.props?.label==='Chi tiết'));assert.ok(!nodes.some(x=>['Chấp nhận','Từ chối'].includes(x.props?.label)));assert.equal(nodes.find(x=>x.type==='DetailPanel').props.title,null);
});

test('a stale poll cannot restore Pending after an accepted row update',async()=>{
 const React=require('react'),slots=[],effects=[];let cursor=0,load,poll,respond,calls=0;
 const page={items:[{...row,status:'Pending'}],totalCount:1,page:1,pageSize:20};
 const source=readFileSync(new URL('../src/hooks/use-admin-withdrawals.ts',import.meta.url),'utf8'),exports={};
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports','setTimeout','clearTimeout','setInterval','clearInterval',compiled)(name=>name==='react'?{...React,useState(value){const i=cursor++;if(!(i in slots))slots[i]=value;return [slots[i],next=>{slots[i]=typeof next==='function'?next(slots[i]):next;}];},useRef(value){const i=cursor++;return slots[i]??(slots[i]={current:value});},useCallback:fn=>fn,useEffect(fn){effects.push(fn);}}:{getAdminWithdrawals:async()=>++calls===1?page:new Promise(resolve=>{respond=resolve;})},exports,fn=>{load=fn;},()=>{},fn=>{poll=fn;},()=>{});
 const query={page:1,pageSize:20,status:'',search:''};const render=()=>{cursor=0;return exports.useAdminWithdrawals(query,true);};
 render();const dispose=effects[0]();load();await new Promise(resolve=>setImmediate(resolve));assert.equal(render().data.items[0].status,'Pending');
 poll();render().updateRequest(row);respond(page);await new Promise(resolve=>setImmediate(resolve));assert.equal(render().data.items[0].status,'Processing');dispose();
});

function detailParts(clipboard){
 const source=readFileSync(new URL('../src/features/withdrawals/withdrawal-detail-parts.tsx',import.meta.url),'utf8'),exports={};
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports','navigator',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {useState:initial=>[initial,()=>{}]};
  if(name==='react-native')return {Platform:{OS:'web'},StyleSheet:{create:x=>x},View:'View',Text:'Text',Pressable:'Pressable'};
  if(name.endsWith('/theme'))return {fonts:{}};
  return new Proxy({},{get:(_,key)=>String(key)});
 },exports,{clipboard});return exports;
}

test('proof drop zone accepts a dropped file and supports the keyboard-accessible picker',()=>{
 const {WithdrawalProofDropZone}=detailParts();const files=[],file={name:'proof.png'},event={preventDefault(){},dataTransfer:{files:[file]}};let chosen=0;
 const zone=WithdrawalProofDropZone({disabled:false,onChoose:()=>chosen++,onFile:value=>files.push(value)});zone.props.onDrop(event);assert.deepEqual(files,[file]);assert.equal(zone.props.children.props.accessibilityRole,'button');zone.props.children.props.onPress();assert.equal(chosen,1);
 WithdrawalProofDropZone({disabled:true,onChoose(){},onFile:value=>files.push(value)}).props.onDrop(event);assert.equal(files.length,1);
});

test('bank copy button copies the exact string including leading zeros',async()=>{
 const values=[],{WithdrawalCopyButton}=detailParts({writeText:async value=>values.push(value)});const control=WithdrawalCopyButton({value:'0000671832582',label:'số tài khoản'});control.props.children[0].props.onPress();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(values,['0000671832582']);
});
