import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
const exports={};
const code=ts.transpileModule(readFileSync(new URL('../src/features/finance/finance-model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','exports',code)(()=>({}),exports);
test('Vietnam period uses local midnight and includes both range endpoint dates',()=>{
 assert(exports.inFinancePeriod('2026-12-30T17:00:00Z','2026-12-31','2026-12-31'));
 assert(exports.inFinancePeriod('2026-12-31T16:59:59Z','2026-12-31','2026-12-31'));
 assert(!exports.inFinancePeriod('2026-12-31T17:00:00Z','2026-12-31','2026-12-31'));
 assert(!exports.inFinancePeriod('2026-12-30T16:59:59Z','2026-12-31','2026-12-31'));
});
test('unknown finance amounts remain unavailable and unsafe numeric totals are not rounded',()=>{
 assert.equal(exports.financeMoney(null),'—');assert.equal(exports.financeMoney(Number.MAX_SAFE_INTEGER+1),'—');
 assert.equal(exports.financeMoney('999999999999999999'),'999.999.999.999.999.999 ₫');
 assert.equal(exports.financeMoney(0),'0 ₫');
});
test('CSV report preserves quoted fields and neutralizes spreadsheet formula text',()=>{
 const csv=exports.financeCsv([['Nội dung','Số tiền'],['=HYPERLINK("example")','10000'],['a,b\nc','-15000']]);
 assert(csv.startsWith('\uFEFF'));assert(csv.includes("'="));assert(csv.includes('"a,b\nc"'));assert(csv.includes("'-15000"));
});
