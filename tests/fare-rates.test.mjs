import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
function client(request){const source=readFileSync(new URL('../src/services/admin-fare-rates.ts',import.meta.url),'utf8');const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const exports={};new Function('require','exports',code)(()=>({adminRequest:request}),exports);return exports;}
const tiers=['motorcycle','car4','car7'].flatMap(vehicle=>[{vehicle,fromDistanceMeters:0,toDistanceMeters:5000,pricePerKm:6000},{vehicle,fromDistanceMeters:5000,toDistanceMeters:null,pricePerKm:5000}]);
const settings={version:'A'.repeat(64),status:'active',currency:'VND',minimumBillableDistanceMeters:2000,updatedAt:'2027-01-02T00:00:00Z',tiers};

test('the overview sidebar opens the fare page instead of the placeholder section dialog',()=>{
 const paths=[],exports={};
 const source=readFileSync(new URL('../src/app/dashboard.tsx',import.meta.url),'utf8');
 const code=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports',code)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {useState:initial=>[typeof initial==='function'?initial():initial,()=>{}]};
  if(name==='expo-router')return {router:{push:path=>paths.push(path)},useLocalSearchParams:()=>({})};
  if(name==='react-native')return {StyleSheet:{create:styles=>styles},useWindowDimensions:()=>({width:1440,height:900}),View:'View',Text:'Text',ScrollView:'ScrollView',Pressable:'Pressable',ActivityIndicator:'ActivityIndicator'};
  if(name==='../constants/theme')return {fonts:{},colors:{}};
  if(name==='../constants/dashboard')return {navigation:[{id:'fare-rates',title:'Bảng giá cước'}],rangeLabels:{today:'Hôm nay'}};
  if(name==='../contexts/auth-context')return {useAuth:()=>({session:{user:{isSuperAdmin:true,fullName:'Fixture',email:'fixture@example.test',roleName:'Super Admin'}}})};
  if(name==='../hooks/use-admin-overview')return {useAdminOverview:()=>({data:null,loading:false,error:'',reload(){}})};
  if(name==='../utils/dashboard')return {formatMoney:String,formatNumber:String};
  return new Proxy({},{get:(_,key)=>String(key)});
 },exports);
 const screen=exports.default(),content=screen.props.children,tree=content.type(content.props);
 function find(node){if(!node||typeof node!=='object')return null;if(node.type==='Sidebar')return node;for(const child of [node.props?.children].flat(Infinity)){const found=find(child);if(found)return found;}return null;}
 const sidebar=find(tree);assert(sidebar);sidebar.props.onNavigate('fare-rates');
 assert.deepEqual(paths,['/fare-rates']);
});

test('distance and whole-VND entry reject ambiguous or out-of-range values',()=>{
 const api=client();assert.equal(api.parseFareKm('5,125'),5125);assert.equal(api.parseFareKm('0.001'),1);
 for(const value of ['','0','-1','1.0001','10001','Infinity','1e2'])assert.equal(api.parseFareKm(value),null);
 assert.equal(api.parseFarePrice('6.000'),6000);assert.equal(api.parseFarePrice('1000000'),1000000);
 for(const value of ['0','-1','6,5','1000001','1e3'])assert.equal(api.parseFarePrice(value),null);
});

test('draft round-trip preserves bounds and rejects gaps, missing vehicle classes and invalid prices',()=>{
 const api=client(),draft=api.fareDraft(settings.tiers);
 assert.deepEqual(api.buildFareTiers(draft).tiers,tiers);
 draft.motorcycle[0].toKm='0';assert(api.buildFareTiers(draft).error);
 draft.motorcycle[0].toKm='5';draft.car4=[];assert(api.buildFareTiers(draft).error);
 draft.car4=[{toKm:'',price:'-1'}];assert(api.buildFareTiers(draft).error);
});

test('preview is progressive, uses the 2km minimum and rounds once to whole VND',()=>{
 const api=client();assert.equal(api.previewFare(tiers,'motorcycle',6000),35000);
 assert.equal(api.previewFare(tiers,'motorcycle',1000),12000);
 assert.equal(api.previewFare(tiers,'motorcycle',5125),30625);
});

test('client sends whole schedule with expected revision and rejects malformed server schedules',async()=>{
 const calls=[],api=client(async(...args)=>{calls.push(args);return settings;});
 assert.deepEqual(await api.getFareRates(),settings);
 await api.changeFareRates(settings.version,tiers,'New fares');
 assert.deepEqual(calls[1].slice(0,3),['fare-rates','PUT',{expectedVersion:settings.version,tiers,note:'New fares'}]);
 for(const invalid of [{...settings,version:'bad'},{...settings,currency:'USD'},{...settings,tiers:tiers.slice(1)},{...settings,tiers:tiers.map((t,i)=>i===0?{...t,pricePerKm:0}:t)}])
  await assert.rejects(client(async()=>invalid).getFareRates());
});
