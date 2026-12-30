import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import {previewFormat} from '../src/features/drivers/driver-file-preview-model.ts';

const require=createRequire(import.meta.url),React=require('react'),ts=require('typescript');
const source=readFileSync(new URL('../src/features/drivers/driver-personal-profile.tsx',import.meta.url),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;

function harness(document=false){
 const moduleCode=document?ts.transpileModule(readFileSync(new URL('../src/features/drivers/driver-file-thumbnail.tsx',import.meta.url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText:code;
 const states=[],requests=[],cleanups=[];let cursor=0,lastDependencies;
 const react={useState(initial){const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],value=>{states[index]=value;}];},useEffect(effect,dependencies){if(lastDependencies&&dependencies.every((value,index)=>value===lastDependencies[index]))return;cleanups.pop()?.();lastDependencies=dependencies;cleanups.push(effect());}};
 const native={Platform:{OS:'web'},StyleSheet:{create:value=>value},...Object.fromEntries(['ActivityIndicator','Image','Pressable','Text','View'].map(name=>[name,name]))};
 const exports={};
 new Function('require','exports',moduleCode)(name=>{
  if(name==='react')return react;
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react-native')return native;
  if(name.endsWith('/admin-drivers'))return {officeFile:(driverId,fileKey,signal)=>new Promise((resolve,reject)=>requests.push({driverId,fileKey,signal,resolve,reject}))};
  if(name.endsWith('/driver-file-preview-model'))return {previewFormat};
  if(name.endsWith('/theme'))return {fonts:{}};
  if(name.endsWith('/driver-intake-ui'))return {intakeUi:{}};
  return new Proxy({},{get:(_,key)=>key==='__esModule'?true:()=>null});
 },exports);
 return {requests,render(fileKey){cursor=0;return document?exports.DriverFileThumbnail({driverId:'driver-1',fileKey,label:'Căn cước — mặt trước'}):exports.DriverPersonalProfile({form:{avatarUrl:fileKey},driverId:'driver-1',disabled:false,readOnly:false,change(){},upload(){}});},close(){cleanups.pop()?.();}};
}
function find(node,type){
 if(!React.isValidElement(node))return;
 if(node.type===type)return node;
 for(const child of React.Children.toArray(node.props.children)){const found=find(child,type);if(found)return found;}
}
const imageBlob=()=>new Blob([Uint8Array.from([137,80,78,71,13,10,26,10])],{type:'application/octet-stream'});
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('uploaded portrait appears inline and updates when another image is uploaded',async()=>{
 const h=harness();
 try{
  assert.equal(find(h.render(''),'Image'),undefined);
  assert.equal(h.requests.length,0);
  assert.ok(find(h.render('first'),'ActivityIndicator'));
  h.requests[0].resolve(imageBlob());await flush();
  const first=find(h.render('first'),'Image');assert.ok(first);
  assert.equal(first.props.resizeMode,'contain');
  const uri=first.props.source.uri;
  assert.equal((await fetch(uri)).headers.get('content-type'),'image/png');
  assert.equal(find(h.render('second'),'Image'),undefined,'The previous portrait must disappear while the replacement loads.');
  assert.ok(h.requests[0].signal.aborted);
  await assert.rejects(fetch(uri),'The previous object URL must be released.');
  h.requests[1].resolve(imageBlob());await flush();
  assert.notEqual(find(h.render('second'),'Image').props.source.uri,uri);
 }finally{h.close();}
});

test('failed and cancelled portrait requests do not display broken or stale images',async()=>{
 const h=harness();
 try{
  h.render('old');h.render('current');
  h.requests[0].resolve(imageBlob());await flush();
  assert.equal(find(h.render('current'),'Image'),undefined);
  h.requests[1].reject(Error('Unavailable'));await flush();
  const tree=h.render('current');
  assert.equal(find(tree,'Image'),undefined);
  assert.equal(find(tree,'ActivityIndicator'),undefined);
 }finally{h.close();}
});

test('documents display inline images and PDFs with storage MIME detection and URL cleanup',async()=>{
 for(const pdf of [false,true]){
  const h=harness(true);let uri;
  try{
   assert.ok(find(h.render('document'),'ActivityIndicator'));
   h.requests[0].resolve(pdf?new Blob(['%PDF-1.7'],{type:'application/octet-stream'}):imageBlob());await flush();
   const tree=h.render('document');
   const preview=find(tree,pdf?'iframe':'Image');assert.ok(preview);
   uri=pdf?preview.props.src.split('#')[0]:preview.props.source.uri;
   assert.equal((await fetch(uri)).headers.get('content-type'),pdf?'application/pdf':'image/png');
  }finally{h.close();}
  assert.ok(h.requests[0].signal.aborted);
  await assert.rejects(fetch(uri));
 }
});

test('document preview failure leaves a readable fallback',async()=>{
 const h=harness(true);
 try{
  h.render('document');h.requests[0].reject(Error('Unavailable'));await flush();
  const tree=h.render('document');
  assert.equal(find(tree,'ActivityIndicator'),undefined);
  assert.equal(find(tree,'Text').props.accessibilityRole,'alert');
 }finally{h.close();}
});

test('opening a saved document keeps thumbnail and popup sibling keys unique',()=>{
 const controls=readFileSync(new URL('../src/features/drivers/driver-controls.tsx',import.meta.url),'utf8');
 const file=ts.createSourceFile('driver-controls.tsx',controls,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const component=file.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='FileField');
 assert.ok(component);
 const compiled=ts.transpileModule(component.getText(file).replace('export ',''),{compilerOptions:{jsx:ts.JsxEmit.React,target:ts.ScriptTarget.ES2022}}).outputText;
 let open=false;
 const render=new Function('React','useState','View','Text','Pressable','Platform','DriverFileThumbnail','DriverFilePreview','ImagePlus','CheckIcon','Eye','s',compiled+'\nreturn FileField;')(React,()=>[open,value=>{open=value;}],'View','Text','Pressable',{OS:'web'},'Thumbnail','Popup','ImagePlus','Check','Eye',{});
 const props={label:'Căn cước — mặt trước',fileKey:'drivers/1/front.png',driverId:'1',onPick(){}};
 const closed=render(props);
 const button=React.Children.toArray(closed.props.children).find(child=>child.type==='Pressable');
 button.props.onPress();
 const tree=render(props);
 const children=tree.props.children.filter(child=>React.isValidElement(child));
 const keyed=children.filter(child=>child.key!==null);
 assert.ok(children.some(child=>child.type==='Thumbnail'));
 assert.ok(children.some(child=>child.type==='Popup'));
 assert.equal(new Set(keyed.map(child=>child.key)).size,keyed.length,'Thumbnail and popup must have distinct sibling keys.');
 const replacement=render({...props,fileKey:'drivers/1/replacement.png'});
 for(const type of ['Thumbnail','Popup']){
  const before=children.find(child=>child.type===type);
  const after=replacement.props.children.find(child=>React.isValidElement(child)&&child.type===type);
  assert.notEqual(before.key,after.key,'Replacing the file must reset both preview components.');
 }
});
