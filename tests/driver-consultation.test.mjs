import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {adminLanding} from '../src/utils/admin-navigation.ts';
const require = createRequire(import.meta.url), ts = require('typescript');
function api(request) {
 const source = readFileSync(new URL('../src/services/admin-consultations.ts', import.meta.url), 'utf8');
 const output = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
 const exports = {}; new Function('require', 'exports', output)(() => ({adminRequest: request}), exports); return exports;
}
const row = {id:'1e24cb2c-fb5a-4431-b90d-67484903d521',fullName:'Nguyễn An',phoneNumber:'0912345678',areaCode:'hcm',vehicleType:'bike',status:'New',handledByAdminId:null,handledByName:null,note:'',createdAt:'2026-12-30T00:00:00Z',updatedAt:'2026-12-30T00:00:00Z',consultedAt:null};
test('care staff land in consultation module', () => {
 assert.equal(adminLanding({isSuperAdmin:false,permissions:['consultations.manage']}), '/consultation');
});
test('list sends server pagination and filters and validates rows', async () => {
 let route; const client = api(async path => {route=path; return {items:[row],page:1,pageSize:20,totalCount:1,newCount:1,inProgressCount:0,completedCount:0};});
 await client.getConsultations({page:1,pageSize:20,search:'An',status:'New'});
 assert.equal(new URL('http://test/'+route).searchParams.get('status'),'New');
 await assert.rejects(api(async()=>({items:[{...row,status:'Unexpected'}],page:1,pageSize:20,totalCount:1,newCount:1,inProgressCount:0,completedCount:0})).getConsultations({page:1,pageSize:20,search:'',status:''}));
});
test('claim and complete use current admin server identity without arbitrary assignee', async () => {
 const calls=[]; const owned={...row,status:'InProgress',handledByAdminId:row.id,handledByName:'Staff'};
 const client=api(async(...args)=>{calls.push(args);return owned;});
 await client.claimConsultation(row.id); await client.updateConsultation(row.id,'Đã gọi',true);
 assert.equal(calls[0][0],`driver-consultations/${row.id}/claim`); assert.equal(calls[0][1],'POST');
 assert.deepEqual(calls[1].slice(0,3),[`driver-consultations/${row.id}`,'PATCH',{note:'Đã gọi',complete:true}]);
});

test('details open in a popup outside the page scroll and close without moving the list', () => {
 const React=require('react'),states=[];let cursor=0;
 const source=readFileSync(new URL('../src/features/consultations/consultation-workspace.tsx',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('require','exports',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {...React,useState(initial){const i=cursor++;if(!(i in states))states[i]=initial;return [states[i],next=>{states[i]=typeof next==='function'?next(states[i]):next;}];},useRef:()=>({current:null})};
  if(name==='react-native')return {View:'View',Text:'Text',TextInput:'TextInput',ScrollView:'ScrollView',Pressable:'Pressable',ActivityIndicator:'ActivityIndicator',StyleSheet:{create:x=>x},useWindowDimensions:()=>({width:1440})};
  if(name==='react-native-safe-area-context')return {SafeAreaView:'SafeAreaView'};
  if(name==='expo-router')return {router:{push(){}}};
  if(name.endsWith('/auth-context'))return {useAuth:()=>({session:{user:{id:row.id,isSuperAdmin:true,permissions:[],fullName:'Admin'}}})};
  if(name.endsWith('/use-admin-consultations'))return {useAdminConsultations:()=>({data:{items:[row],totalCount:1,newCount:1,inProgressCount:0,completedCount:0},loading:false,error:'',reload(){}})};
  if(name.endsWith('/admin-consultations'))return {consultationStatuses:{New:'Chưa tư vấn',InProgress:'Đang tư vấn',Completed:'Đã tư vấn'},consultationAreas:{hcm:'TP. Hồ Chí Minh'}};
  if(name.endsWith('/theme'))return {colors:{},fonts:{}};
  return new Proxy({},{get:(_,key)=>String(key)});
 },exports);
 let nodes=[];
 function walk(node,ancestors=[]){if(!node||typeof node!=='object')return;nodes.push({node,ancestors});const children=node.props?.children;for(const child of Array.isArray(children)?children:[children])Array.isArray(child)?child.forEach(x=>walk(x,[...ancestors,node.type])):walk(child,[...ancestors,node.type]);}
 function render(){cursor=0;nodes=[];walk(exports.ConsultationWorkspace());}
 render();assert.equal(nodes.some(x=>x.node.type==='DetailPanel'),false);
 nodes.find(x=>x.node.type==='TableButton'&&x.node.props.label==='Chi tiết').node.props.onPress();render();
 const popup=nodes.find(x=>x.node.type==='DetailPanel');assert.ok(popup);assert.equal(popup.node.props.title,'Thông tin tư vấn');assert.equal(popup.ancestors.includes('ScrollView'),false);
 popup.node.props.onClose();render();assert.equal(nodes.some(x=>x.node.type==='DetailPanel'),false);
});
