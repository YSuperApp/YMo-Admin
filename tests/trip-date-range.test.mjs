import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import * as dateModel from '../src/features/drivers/driver-date-model.ts';

const require=createRequire(import.meta.url),ts=require('typescript');
const source=readFileSync(new URL('../src/features/trips/trip-date-range-model.ts',import.meta.url),'utf8').replace("'../drivers/driver-date-model'",JSON.stringify(new URL('../src/features/drivers/driver-date-model.ts',import.meta.url).href));
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const rangeModel=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const {selectTripRangeDate,canApplyTripRange}=rangeModel;

test('quick ranges include longer intervals and handle year and month boundaries inclusively',()=>{
 assert.deepEqual(rangeModel.presetTripRange('last7','2026-01-03'),{fromDate:'2025-12-28',toDate:'2026-01-03'});
 assert.deepEqual(rangeModel.presetTripRange('lastMonth','2024-03-10'),{fromDate:'2024-02-01',toDate:'2024-02-29'});
 for(const days of [7,14,30,60,90,180,365]){
  const range=rangeModel.presetTripRange('last'+days,'2026-12-30');
  assert.equal(rangeModel.tripRangeDays(range),days);
 }
 assert.deepEqual(rangeModel.presetTripRange('lastYear','2026-12-30'),{fromDate:'2025-01-01',toDate:'2025-12-31'});
 assert.ok(rangeModel.tripRangeDays({fromDate:'2020-01-01',toDate:'2026-12-30'})>2000);
 assert.equal(canApplyTripRange({fromDate:'2020-01-01',toDate:'2026-12-30'},'2026-12-30'),true);
});

test('range selection supports different months, reversed clicks and same-day intervals',()=>{
 const first=selectTripRangeDate({fromDate:'',toDate:''},'2026-11-28');
 assert.deepEqual(first,{fromDate:'2026-11-28',toDate:''});
 assert.deepEqual(selectTripRangeDate(first,'2026-12-03'),{fromDate:'2026-11-28',toDate:'2026-12-03'});
 assert.deepEqual(selectTripRangeDate(first,'2026-10-01'),{fromDate:'2026-10-01',toDate:'2026-11-28'});
 assert.deepEqual(selectTripRangeDate(first,'2026-11-28'),{fromDate:'2026-11-28',toDate:'2026-11-28'});
 assert.deepEqual(selectTripRangeDate({fromDate:'2026-11-28',toDate:'2026-12-03'},'2026-12-15'),{fromDate:'2026-12-15',toDate:''});
});

test('only complete real date ranges allowed by the trip API can be applied',()=>{
 const today='2026-12-30';
 assert.equal(canApplyTripRange({fromDate:'2026-11-28',toDate:'2026-12-30'},today),true);
 for(const range of [{fromDate:'',toDate:''},{fromDate:'2026-11-28',toDate:''},{fromDate:'2026-12-30',toDate:'2026-11-28'},{fromDate:'2026-02-30',toDate:today},{fromDate:'1999-12-31',toDate:today},{fromDate:today,toDate:'2026-12-31'}])assert.equal(canApplyTripRange(range,today),false);
});

test('calendar edits stay in a draft until Apply; Cancel preserves the active interval',()=>{
 const React=require('react'),states=[],changes=[];let cursor=0,value={fromDate:'2020-11-01',toDate:'2020-11-05'};
 const code=ts.transpileModule(readFileSync(new URL('../src/features/trips/trip-date-range-picker.tsx',import.meta.url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};new Function('require','exports',code)(name=>{
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react')return {useState(initial){const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];},useRef:()=>({current:{measureInWindow:callback=>callback(500,100,38,38)}}),useEffect(){}};
  if(name==='react-native')return {...Object.fromEntries(['Modal','Pressable','ScrollView','Text','View'].map(name=>[name,name])),Platform:{OS:'web'},StyleSheet:{create:value=>value,absoluteFill:{}},useWindowDimensions:()=>({width:1024,height:900})};
  if(name.endsWith('/theme'))return {fonts:{}};
  if(name.endsWith('/driver-date-model'))return dateModel;
  if(name==='./trip-date-range-model')return rangeModel;
  return {__esModule:true,default:()=>null};
 },exports);
 function render(){cursor=0;return exports.TripDateRangePicker({value,onChange:next=>{changes.push(next);value=next;}});}
 function nodes(node,predicate){if(!React.isValidElement(node))return [];return [...(predicate(node)?[node]:[]),...React.Children.toArray(node.props.children).flatMap(child=>nodes(child,predicate))];}
 function press(label){const node=nodes(render(),node=>node.type==='Pressable'&&(node.props.accessibilityLabel===label||nodes(node,child=>child.type==='Text'&&child.props.children===label).length))[0];assert.ok(node,label);assert.ok(!node.props.disabled,label+' must be enabled');node.props.onPress();}
 function open(){nodes(render(),node=>node.type==='Pressable'&&node.props['aria-haspopup']==='dialog')[0].props.onPress();}
 open();
 assert.equal(nodes(render(),node=>node.type==='select').length,0,'Calendar navigation uses the styled month/year picker.');
 press('Chọn tháng — Lịch bắt đầu');press('Tháng 10 — Lịch bắt đầu');
 press('Chọn năm — Lịch bắt đầu');press('2021 — Lịch bắt đầu');
 assert.deepEqual(states[2],{year:2021,month:9});assert.equal(changes.length,0);
 press('Hủy');open();press('Chọn ngày 28/11/2020');
 assert.equal(nodes(render(),node=>node.props.accessibilityLabel==='Áp dụng khoảng ngày')[0].props.disabled,true);
 press('Chọn ngày 03/12/2020');assert.equal(changes.length,0);
 press('Hủy');assert.equal(changes.length,0);
 open();assert.deepEqual(states[1],{fromDate:'2020-11-01',toDate:'2020-11-05'});
 press('Chọn ngày 28/11/2020');press('Chọn ngày 03/12/2020');press('Áp dụng khoảng ngày');
 assert.deepEqual(changes,[{fromDate:'2020-11-28',toDate:'2020-12-03'}]);
 assert.equal(nodes(render(),node=>node.type==='Modal')[0].props.visible,false);
 open();press('Xóa lọc ngày');assert.deepEqual(changes[1],{fromDate:'',toDate:''});
 open();press('Chọn năm — Lịch bắt đầu');press('365 ngày qua');assert.equal(changes.length,2);assert.equal(rangeModel.tripRangeDays(states[1]),365);
 assert.ok(nodes(render(),node=>node.props.accessibilityLabel?.startsWith('Chọn ngày ')).length>=42,'A quick range returns the calendars to day selection.');
 assert.equal(nodes(render(),node=>node.type==='Pressable'&&node.props.accessibilityLabel?.startsWith('Chọn tháng —')).length,2,'Both calendars expose styled month navigation.');
 press('Áp dụng khoảng ngày');assert.equal(rangeModel.tripRangeDays(changes[2]),365);
});
