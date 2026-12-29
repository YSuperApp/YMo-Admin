import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
const require=createRequire(import.meta.url),ts=require('typescript');
const source=readFileSync(new URL('../src/features/drivers/driver-table-model.ts',import.meta.url),'utf8').replace("'./driver-model'",JSON.stringify(new URL('../src/features/drivers/driver-model.ts',import.meta.url).href));
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {paginationItems,driverVehicleLabel,driverJoinedDate,driverWorkbook}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));

test('table layout does not put raw text or inline whitespace inside native layout elements',()=>{
 for(const name of ['driver-management.tsx','driver-table-controls.tsx','driver-workspace.tsx']){
  const source=readFileSync(new URL('../src/features/drivers/'+name,import.meta.url),'utf8'),file=ts.createSourceFile(name,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function visit(node){
   if(ts.isJsxElement(node)&&['View','Pressable','ScrollView'].includes(node.openingElement.tagName.getText(file)))for(const child of node.children){
    if(ts.isJsxText(child))assert.ok(!child.text.trim()&&(!child.text||/[\r\n]/.test(child.text)),`${name} contains raw text inside ${node.openingElement.tagName.getText(file)}.`);
   }
   ts.forEachChild(node,visit);
  }
  visit(file);
 }
});

test('pagination stays ordered, bounded and includes first/current/last on large result sets',()=>{
 for(const total of [1,2,7,8,25,255])for(let current=1;current<=total;current++){
  const items=paginationItems(current,total),pages=items.filter(value=>typeof value==='number');
  assert.equal(pages[0],1);assert.equal(pages.at(-1),total);assert.ok(pages.includes(current));assert.equal(pages.length,new Set(pages).size);assert.ok(items.length<=9);
  assert.deepEqual([...pages].sort((a,b)=>a-b),pages);assert.ok(pages.every(value=>value>=1&&value<=total));
 }
});
test('table labels use real seat counts and unknown joining dates stay unknown',()=>{
 assert.equal(driverVehicleLabel({vehicleType:1}),'YMo Bike');assert.equal(driverVehicleLabel({vehicleType:2,seatCount:7}),'YMo Car (7 chỗ)');
 assert.equal(driverJoinedDate(null),'—');assert.equal(driverJoinedDate('bad date'),'—');assert.equal(driverJoinedDate('2026-12-28T18:00:00Z'),'29/12/2026');
});
test('Excel output contains a valid ZIP directory, escaped inline text and no injected formulas',()=>{
 const driver={id:'fixture',fullName:'=HYPERLINK("bad") <Tài xế>',username:'a&b@example.test',vehicleType:1,licensePlate:'59-A1',operatingArea:'Hồ Chí Minh',status:6,joinedAt:null};
 const output=driverWorkbook([driver]),view=new DataView(output.buffer),decoder=new TextDecoder(),files=new Map();let offset=0;
 function crc32(data){let result=0xFFFFFFFF;for(const value of data){result^=value;for(let bit=0;bit<8;bit++)result=(result>>>1)^((result&1)?0xEDB88320:0);}return (result^0xFFFFFFFF)>>>0;}
 while(view.getUint32(offset,true)===0x04034B50){
  const length=view.getUint32(offset+18,true),nameLength=view.getUint16(offset+26,true),extra=view.getUint16(offset+28,true),start=offset+30+nameLength+extra;
  const name=decoder.decode(output.slice(offset+30,offset+30+nameLength)),data=output.slice(start,start+length);
  assert.equal(crc32(data),view.getUint32(offset+14,true));files.set(name,decoder.decode(data));offset=start+length;
 }
 assert.equal(view.getUint32(offset,true),0x02014B50);assert.equal(view.getUint32(output.length-22,true),0x06054B50);assert.equal(files.size,5);
 const sheet=files.get('xl/worksheets/sheet1.xml');assert.ok(sheet.includes('&lt;Tài xế&gt;'));assert.ok(sheet.includes('a&amp;b@example.test'));assert.ok(sheet.includes('Bị khóa'));assert.ok(sheet.includes('=HYPERLINK(&quot;bad&quot;)'));assert.ok(!sheet.includes('<f>'));assert.ok(sheet.includes('t="inlineStr"'));
});
