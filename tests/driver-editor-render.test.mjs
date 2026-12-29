import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';

const require=createRequire(import.meta.url);
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {View}=require('react-native-web');
const ts=require('typescript');

test('driver editor navigation renders every step without text directly inside a native View',()=>{
 const source=readFileSync(new URL('../src/features/drivers/driver-editor.tsx',import.meta.url),'utf8');
 const file=ts.createSourceFile('driver-editor.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 let footer;
 function visit(node){
  if(ts.isJsxElement(node)&&node.openingElement.attributes.properties.some(attribute=>ts.isJsxAttribute(attribute)&&attribute.name.getText(file)==='style'&&attribute.initializer?.getText(file)==='{s.bottom}'))footer=node.getText(file);
  ts.forEachChild(node,visit);
 }
 visit(file);assert.ok(footer,'The test must render the actual driver editor footer.');
 const code=ts.transpileModule(`const renderFooter=(step,readOnly)=>(${footer});`,{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022}}).outputText;
 const Button=({label})=>React.createElement(View,{accessibilityRole:'button',accessibilityLabel:label});
 const renderFooter=new Function('React','View','TableButton','s','ui','busy','setStep','save','close','ArrowLeft','ArrowRight','Save',code+'\nreturn renderFooter;')(React,View,Button,{bottom:{}},{actions:{}},false,()=>{},async()=>{},()=>{},()=>null,()=>null,()=>null);
 const errors=[],original=console.error;console.error=(...args)=>errors.push(args.join(' '));
 try{
  for(const readOnly of [false,true])for(let step=0;step<4;step++){
   const html=renderToStaticMarkup(renderFooter(step,readOnly));
   assert.equal(html.includes('aria-label="Bước trước"'),step>0);
   assert.equal(html.includes('aria-label="Bước tiếp theo"'),step<3);
   assert.equal(html.includes('aria-label="Lưu nháp"'),!readOnly);
  }
 }finally{console.error=original;}
 assert.deepEqual(errors,[],'Native Views must not receive raw text or whitespace children.');
});
