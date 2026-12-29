import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {previewFormat,fitPreviewImage} from '../src/features/drivers/driver-file-preview-model.ts';

test('only supported image/PDF signatures enter the viewer, including generic storage MIME responses',()=>{
 assert.equal(previewFormat(Uint8Array.from([0xFF,0xD8,0xFF,0xE0])),'image/jpeg');
 assert.equal(previewFormat(Uint8Array.from([137,80,78,71,13,10,26,10])),'image/png');
 assert.equal(previewFormat(new TextEncoder().encode('RIFF1234WEBPxxxx')),'image/webp');
 assert.equal(previewFormat(new TextEncoder().encode('%PDF-1.7')),'application/pdf');
 for(const content of ['<html>fake.pdf</html>','<svg></svg>','', 'RIFF1234WAVE'])assert.equal(previewFormat(new TextEncoder().encode(content)),null);
});
test('image fitting preserves aspect ratio, stays in the viewport and clamps zoom',()=>{
 assert.deepEqual(fitPreviewImage(1600,1000,800,500,1),{width:800,height:500});
 assert.deepEqual(fitPreviewImage(600,1200,800,500,1),{width:250,height:500});
 assert.deepEqual(fitPreviewImage(1600,1000,800,500,2),{width:1600,height:1000});
 assert.deepEqual(fitPreviewImage(1600,1000,800,500,99),{width:2400,height:1500});
 assert.deepEqual(fitPreviewImage(0,0,800,500,1),{width:0,height:0});
});
test('popup layout contains no raw text inside native layout elements',()=>{
 const require=createRequire(import.meta.url),ts=require('typescript');const source=readFileSync(new URL('../src/features/drivers/driver-file-preview.tsx',import.meta.url),'utf8');
 const file=ts.createSourceFile('driver-file-preview.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 function visit(node){if(ts.isJsxElement(node)&&['View','Pressable','Modal'].includes(node.openingElement.tagName.getText(file)))for(const child of node.children)if(ts.isJsxText(child))assert.ok(!child.text.trim()&&(!child.text||/[\r\n]/.test(child.text)),'Popup native views must not receive text children.');ts.forEachChild(node,visit);}
 visit(file);
});
