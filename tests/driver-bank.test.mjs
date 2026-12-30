import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import {newOfficeForm} from '../src/features/drivers/driver-model.ts';

const require=createRequire(import.meta.url),React=require('react'),ts=require('typescript');
const compile=path=>ts.transpileModule(readFileSync(new URL(path,import.meta.url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const banks=[{code:'VCB',shortName:'Vietcombank',name:'Ngân hàng Ngoại thương Việt Nam',logoUrl:'https://cdn.vietqr.io/img/VCB.png'},{code:'ICB',shortName:'VietinBank',name:'Ngân hàng Công thương Việt Nam',logoUrl:'https://cdn.vietqr.io/img/ICB.png'}];
function all(node,predicate){
 if(!React.isValidElement(node))return [];
 return [...(predicate(node)?[node]:[]),...React.Children.toArray(node.props.children).flatMap(child=>all(child,predicate))];
}
function picker({readOnly=false,disabled=false}={}){
 const states=[banks,false,'',0,false,''];let cursor=0;
 const form=newOfficeForm();form.fullName='Nguyễn Văn A';
 const exports={};
 const native=Object.fromEntries(['ActivityIndicator','Image','Modal','Pressable','ScrollView','Text','TextInput','View'].map(name=>[name,name]));
 native.StyleSheet={create:styles=>styles};
 new Function('require','exports',compile('../src/features/drivers/driver-bank-section.tsx'))(name=>{
  if(name==='react')return {useState(initial){const index=cursor++;if(!(index in states))states[index]=initial;return [states[index],value=>{states[index]=typeof value==='function'?value(states[index]):value;}];},useEffect(){}};
  if(name==='react/jsx-runtime')return require(name);
  if(name==='react-native')return native;
  if(name.endsWith('/theme'))return {fonts:{}};
  if(name.endsWith('/admin-drivers'))return {driverBankOptions:async()=>banks};
  if(name==='./driver-controls')return {Section:'Section',Field:'Field',Button:'Button',driverUi:{}};
  return {__esModule:true,default:()=>null};
 },exports);
 return {form,render(){cursor=0;return exports.DriverBankSection({form,disabled,readOnly,change:(key,value)=>{form[key]=value;}});}};
}

test('bank picker searches Vietnamese names and selects bank name and logo together',()=>{
 const h=picker();let tree=h.render();
 all(tree,n=>n.props.accessibilityLabel==='Chọn ngân hàng thụ hưởng'&&n.type==='Pressable')[0].props.onPress();
 tree=h.render();assert.equal(all(tree,n=>n.type==='Modal')[0].props.visible,true);
 const search=all(tree,n=>n.type==='TextInput')[0];search.props.onChangeText('ngoai thuong');
 tree=h.render();const options=all(tree,n=>n.props.accessibilityRole==='radio');
 assert.equal(options.length,1);assert.match(options[0].props.accessibilityLabel,/Vietcombank/);
 options[0].props.onPress();tree=h.render();
 assert.equal(h.form.bankCode,'VCB');assert.equal(h.form.bankName,banks[0].name);
 assert.equal(all(tree,n=>n.type==='Modal')[0].props.visible,false);
 const logo=all(tree,n=>typeof n.type==='function'&&n.props.bank?.code==='VCB')[0];
 assert.equal(logo.props.bank.logoUrl,banks[0].logoUrl);
 all(tree,n=>n.type==='Pressable'&&n.props.onPress&&all(n,child=>child.type==='Text'&&child.props.children==='Lấy tên từ hồ sơ tài xế').length)[0].props.onPress();
 assert.equal(h.form.bankAccountHolderName,'NGUYỄN VĂN A');
 search.props.onChangeText('unmatched');tree=h.render();
 assert.equal(all(tree,n=>n.props.accessibilityRole==='radio').length,0);
 assert.ok(all(tree,n=>n.type==='Text'&&typeof n.props.children==='string'&&n.props.children.includes('Không tìm thấy')).length);
});

test('bank picker respects disabled and read-only onboarding states',()=>{
 const locked=picker({disabled:true}).render();
 assert.equal(all(locked,n=>n.type==='Pressable'&&n.props.accessibilityLabel==='Chọn ngân hàng thụ hưởng')[0].props.disabled,true);
 const readOnly=picker({readOnly:true}).render();
 assert.equal(all(readOnly,n=>n.type==='Pressable'&&n.props.accessibilityLabel==='Chọn ngân hàng thụ hưởng').length,0);
 assert.ok(all(readOnly,n=>n.type==='Field').every(field=>field.props.disabled));
});

test('catalog decoder accepts encoded logo names and rejects duplicates or untrusted logo origins',async()=>{
 let value=banks,path;const exports={};
 new Function('require','exports',compile('../src/services/admin-drivers.ts'))(()=>({adminRequest:async route=>{path=route;return value;}}),exports);
 assert.deepEqual(await exports.driverBankOptions(),banks);assert.equal(path,'drivers/banks');
 value=[{...banks[0],logoUrl:'https://cdn.vietqr.io/img/NHB%20HN.png'}];assert.equal((await exports.driverBankOptions()).length,1);
 for(const invalid of [[banks[0],banks[0]],[{...banks[0],logoUrl:'https://example.test/logo.png'}],[]]){
  value=invalid;await assert.rejects(exports.driverBankOptions());
 }
});

test('bank logos are bundled as valid local images',()=>{
 const directory=new URL('../public/banks/',import.meta.url),files=readdirSync(directory);
 assert.ok(files.length>=40);assert.ok(files.includes('VCB.png'));assert.ok(files.includes('ICB.png'));
 for(const file of files){
  const image=readFileSync(new URL(file,directory));
  assert.ok(image.length>100,file);
  assert.ok(image.subarray(0,8).toString('hex')==='89504e470d0a1a0a'||image.subarray(0,3).toString('hex')==='ffd8ff',file);
 }
});
