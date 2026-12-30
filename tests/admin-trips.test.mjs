import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import * as dashboard from '../src/constants/dashboard.ts';

const require=createRequire(import.meta.url),ts=require('typescript');
function client(request){
 const source=readFileSync(new URL('../src/services/admin-trips.ts',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('require','exports',compiled)(()=>({adminRequest:request}),exports);return exports;
}
const row={id:'12345678-1234-1234-1234-123456789012',code:'YM0001',service:'bike',status:'Completed',driver:'Driver',customer:'Customer',fare:0,createdAt:'2026-10-01T03:00:00Z',pickup:'A',destination:'B'};

test('trip listing uses its own endpoint, all-time default, server filters and pagination',async()=>{
 let path;const api=client(async route=>{path=route;return {items:[row],page:2,pageSize:20,totalCount:21};});
 const result=await api.getAdminTrips({page:2,pageSize:20,search:'#YM 01',status:'Completed',fromDate:'2026-10-01',toDate:''});
 const query=new URL('http://localhost/'+path);
 assert.equal(query.pathname,'/trips');assert.equal(query.searchParams.get('page'),'2');assert.equal(query.searchParams.get('search'),'#YM 01');assert.equal(query.searchParams.get('status'),'Completed');assert.equal(query.searchParams.has('range'),false);assert.equal(query.searchParams.has('toDate'),false);
 assert.equal(result.totalCount,21);assert.equal(api.tripFromRow(row).fare,0);assert.equal(api.tripFromRow(row).status,'completed');
 assert.equal(api.tripFromRow({...row,status:'Arrived'}).status,'arrived');
});

test('trip list rejects malformed server rows and inconsistent counts',async()=>{
 for(const value of [{items:[{...row,status:'Unexpected'}],page:1,pageSize:20,totalCount:1},{items:[{...row,fare:-1}],page:1,pageSize:20,totalCount:1},{items:[row,row],page:1,pageSize:20,totalCount:2},{items:[row],page:1,pageSize:20,totalCount:0}]){
  await assert.rejects(client(async()=>value).getAdminTrips({page:1,pageSize:20,search:'',status:'',fromDate:'',toDate:''}));
 }
});

test('trips navigation opens a route from dashboard and driver workspace',()=>{
 for(const file of ['../src/app/dashboard.tsx','../src/features/drivers/driver-workspace.tsx']){
  const source=readFileSync(new URL(file,import.meta.url),'utf8');
  assert.match(source,/section\s*===\s*'trips'[\s\S]{0,100}router\.push\('\/trips'\)/);
 }
 const source=readFileSync(new URL('../src/app/dashboard.tsx',import.meta.url),'utf8');
 assert.ok(!source.includes("panel?.kind === 'trips' && <TripsTable"));
});

test('status popup selects API status codes and supports clearing to all statuses',()=>{
 const React=require('react'),states=[],changes=[];let cursor=0,value='Completed';
 const source=readFileSync(new URL('../src/features/trips/trip-status-filter.tsx',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('require','exports',compiled)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {useState(initial){const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=next;}];},useRef:()=>({current:{measureInWindow:callback=>callback(400,100,170,38)}}),useEffect(){}};
  if(name==='react-native')return {...Object.fromEntries(['Modal','Pressable','ScrollView','Text','View'].map(name=>[name,name])),Platform:{OS:'web'},StyleSheet:{create:value=>value,absoluteFill:{}},useWindowDimensions:()=>({width:1200,height:900})};
  if(name.endsWith('/dashboard'))return dashboard;
  if(name.endsWith('/theme'))return {fonts:{}};
  if(name.endsWith('/admin-trips'))return client(async()=>null);
  return {__esModule:true,default:()=>null};
 },exports);
 function render(){cursor=0;return exports.TripStatusFilter({value,onChange:next=>{value=next;changes.push(next);}});}
 function nodes(node,predicate){if(!React.isValidElement(node))return [];return [...(predicate(node)?[node]:[]),...React.Children.toArray(node.props.children).flatMap(child=>nodes(child,predicate))];}
 const open=()=>nodes(render(),node=>node.type==='Pressable'&&node.props['aria-haspopup']==='dialog')[0].props.onPress();
 open();assert.equal(changes.length,0);assert.equal(nodes(render(),node=>node.type==='Modal')[0].props.visible,true);
 assert.equal(nodes(render(),node=>node.props.accessibilityRole==='radio').length,9);
 const selected=nodes(render(),node=>node.props.accessibilityRole==='radio'&&node.props.accessibilityLabel==='Hoàn thành')[0];assert.equal(selected.props.accessibilityState.checked,true);
 nodes(render(),node=>node.props.accessibilityRole==='radio'&&node.props.accessibilityLabel==='Đã hủy')[0].props.onPress();
 assert.deepEqual(changes,['Cancelled']);assert.equal(nodes(render(),node=>node.type==='Modal')[0].props.visible,false);
 open();nodes(render(),node=>node.props.accessibilityRole==='radio'&&node.props.accessibilityLabel==='Tất cả trạng thái')[0].props.onPress();
 assert.deepEqual(changes,['Cancelled','']);
});
