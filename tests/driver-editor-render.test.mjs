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
  for(const readOnly of [false,true])for(let step=0;step<5;step++){
   const html=renderToStaticMarkup(renderFooter(step,readOnly));
   assert.equal(html.includes('aria-label="Bước trước"'),step>0);
   assert.equal(html.includes('aria-label="Bước tiếp theo"'),step<4);
   assert.equal(html.includes('aria-label="Lưu nháp"'),!readOnly);
  }
 }finally{console.error=original;}
 assert.deepEqual(errors,[],'Native Views must not receive raw text or whitespace children.');
});

test('activation accepts an uploaded signed contract without drafted content',()=>{
 const source=readFileSync(new URL('../src/features/drivers/driver-editor.tsx',import.meta.url),'utf8');
 const file=ts.createSourceFile('driver-editor.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 let activation;
 function visit(node){if(ts.isJsxSelfClosingElement(node)&&node.tagName.getText(file)==='Button'&&node.attributes.properties.some(attribute=>ts.isJsxAttribute(attribute)&&attribute.name.getText(file)==='label'&&attribute.initializer?.text==='Xác nhận và kích hoạt tài xế'))activation=node.getText(file);ts.forEachChild(node,visit);}
 visit(file);assert.ok(activation);
 const compiled=ts.transpileModule(`const render=(busy,originals,form)=>(${activation});`,{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022}}).outputText;
 const render=new Function('React','Button','setConfirm',compiled+'\nreturn render;')(React,'button',()=>{});
 const signed={contractAccepted:true,contractFile:'drivers/1/contract.pdf',contractContent:''};
 assert.equal(render(false,true,signed).props.disabled,false);
 assert.equal(render(true,true,signed).props.disabled,true);
 assert.equal(render(false,false,signed).props.disabled,true);
 assert.equal(render(false,true,{...signed,contractAccepted:false}).props.disabled,true);
 assert.equal(render(false,true,{...signed,contractFile:''}).props.disabled,true);
});
