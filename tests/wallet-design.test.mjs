import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
const require=createRequire(import.meta.url),ts=require('typescript'),exports={};
const code=ts.transpileModule(readFileSync(new URL('../src/features/system-wallet/wallet-model.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('exports',code)(exports);
test('numbered paging includes edges/current without duplicate or invalid pages',()=>{
 assert.deepEqual(exports.walletPages(1,1),[1]);assert.deepEqual(exports.walletPages(1,22),[1,2,3,4,5,'…',22]);
 assert.deepEqual(exports.walletPages(12,22),[1,'…',10,11,12,13,14,'…',22]);
 assert.deepEqual(exports.walletPages(22,22),[1,'…',18,19,20,21,22]);
});
test('wallet date filters use Vietnam dates and preserve all-time records',()=>{
 const now=new Date('2026-12-31T18:00:00Z');
 assert.deepEqual(exports.walletDateBounds('all',now),{});
 assert.deepEqual(exports.walletDateBounds('today',now),{fromDate:'2027-01-01',toDate:'2027-01-01'});
 assert.deepEqual(exports.walletDateBounds('month',now),{fromDate:'2027-01-01',toDate:'2027-01-31'});
});

test('wallet and finance SVG render without invalid DOM properties or responder handlers',()=>{
 const React=require('react'),native=require('react-native-web'),{renderToStaticMarkup}=require('react-dom/server');
 // Load the installed web implementation with the same native->web alias Metro uses.
 const root=dirname(require.resolve('react-native-svg')),cache=new Map();
 function loadSvg(file){
  const resolved=require.resolve(file);if(cache.has(resolved))return cache.get(resolved).exports;
  const scoped=createRequire(resolved),module={exports:{}};cache.set(resolved,module);
  const local=name=>{if(name==='react-native')return native;const target=scoped.resolve(name);return target.startsWith(root)?loadSvg(target):scoped(name);};
  new Function('require','module','exports','__filename','__dirname',readFileSync(resolved,'utf8'))(local,module,module.exports,resolved,dirname(resolved));return module.exports;
 }
 const {prepare}=loadSvg(join(root,'web/utils/prepare.js'));
 const svgTouchables=[];
 const shape=tag=>props=>{if(props.onPress||props.onPressIn||props.onPressOut||props.onLongPress)svgTouchables.push(tag);return React.createElement(tag,prepare({props,elementRef:{current:null},touchableHandleResponderTerminate(){}}));};
 const svg={__esModule:true,default:shape('svg'),...Object.fromEntries(['Defs','LinearGradient','Stop','Rect','Path','Ellipse','G','Circle','Line','Text'].map(name=>[name,shape(name[0].toLowerCase()+name.slice(1))]))},component={};
 const source=readFileSync(new URL('../src/features/system-wallet/wallet-illustration.tsx',import.meta.url),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports',compiled)(name=>name==='react-native'?native:name==='react-native-svg'?svg:require(name),component);
 const chart={};const chartSource=readFileSync(new URL('../src/features/finance/finance-charts.tsx',import.meta.url),'utf8');
 const chartCode=ts.transpileModule(chartSource,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports',chartCode)(name=>{
  if(name==='react-native')return native;if(name==='react-native-svg')return svg;
  if(name==='./finance-model')return {financeMoney:String};if(name==='./finance-styles')return {financeStyles:{}};
  if(name.startsWith('lucide-react-native/'))return {__esModule:true,default:()=>null};return require(name);
 },chart);
 const warnings=[],previous=console.error;let html;
 try{console.error=(...args)=>warnings.push(args.map(String).join(' '));html=renderToStaticMarkup(React.createElement(component.WalletIllustration));renderToStaticMarkup(React.createElement(chart.FinanceChart,{points:[{label:'25/12',revenue:10000,trips:1},{label:'26/12',revenue:20000,trips:2}],loading:false}));}finally{console.error=previous;}
 assert.deepEqual(warnings.filter(message=>/Invalid DOM property|transform-origin|Unknown event handler property/.test(message)),[]);
 assert.deepEqual(svgTouchables,[],'SVG elements must not receive native touch handlers on web');
 assert(html.includes('<svg'));
 assert(html.includes('rotate(-22 86 55)'));assert(html.includes('rotate(-12 91 57)'));
});
