import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
const require=createRequire(import.meta.url),ts=require('typescript');
const source=readFileSync(new URL('../src/features/drivers/driver-detail-model.ts',import.meta.url),'utf8').replace("'./driver-model'",JSON.stringify(new URL('../src/features/drivers/driver-model.ts',import.meta.url).href));
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {driverAge,profileDate,activityStatus,genderLabel}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('age changes on the Vietnam birthday and unavailable or invalid birth dates are not fabricated',()=>{
 assert.equal(driverAge('1998-08-15',new Date('2026-08-14T16:59:59Z')),27);
 assert.equal(driverAge('1998-08-15',new Date('2026-08-14T17:00:00Z')),28);
 assert.equal(driverAge(null),null);assert.equal(driverAge('1998-02-30'),null);assert.equal(profileDate(null),'—');assert.equal(profileDate('1998-02-30'),'—');assert.equal(profileDate('1998-08-15'),'15/08/1998');
});
test('account and document review histories preserve separate status meanings',()=>{
 assert.equal(activityStatus('driver.account.review',6),'Bị khóa');assert.equal(activityStatus('driver.account.review',5),'Đình chỉ');
 assert.equal(activityStatus('driver.document.review',2),'Từ chối');assert.equal(activityStatus('driver.vehicle.review',2),'Đã duyệt');assert.equal(activityStatus('driver.office.save',null),'');assert.equal(genderLabel(null),'Chưa khai báo');
});
test('detail layout contains no raw text children in native View or Pressable elements',()=>{
 for(const name of ['driver-detail.tsx','driver-detail-ui.tsx','driver-detail-history.tsx','driver-detail-contract.tsx','driver-trip-list.tsx','driver-create-account.tsx','driver-intake-ui.tsx','driver-personal-profile.tsx','driver-date-field.tsx','driver-controls.tsx','driver-registration.tsx']){
  const text=readFileSync(new URL('../src/features/drivers/'+name,import.meta.url),'utf8'),file=ts.createSourceFile(name,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function visit(node){if(ts.isJsxElement(node)&&['View','Pressable','ScrollView','LinearGradient'].includes(node.openingElement.tagName.getText(file)))for(const child of node.children)if(ts.isJsxText(child))assert.ok(!child.text.trim()&&(!child.text||/[\r\n]/.test(child.text)),`Raw text found in ${name}`);ts.forEachChild(node,visit);}
  visit(file);
 }
});
