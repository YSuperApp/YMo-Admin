import type {DriverListItem} from '../../services/admin-drivers';
import {driverStatusLabels} from './driver-model';

export function paginationItems(current:number,total:number):(number|'…')[]{
 if(total<=7)return Array.from({length:Math.max(1,total)},(_,index)=>index+1);
 const pages=[1,...Array.from({length:5},(_,index)=>Math.min(Math.max(current-2,2),total-5)+index),total];
 const result:(number|'…')[]=[];
 for(const page of [...new Set(pages)]){const previous=result.at(-1);if(typeof previous==='number'&&page-previous>1)result.push('…');result.push(page);}
 return result;
}
export const driverVehicleLabel=(driver:Pick<DriverListItem,'vehicleType'|'seatCount'>)=>driver.vehicleType===1?'YMo Bike':driver.vehicleType===2?`YMo Car${driver.seatCount?` (${driver.seatCount} chỗ)`:''}`:'Chưa có phương tiện';
export const driverJoinedDate=(value:string|null|undefined)=>value&&Number.isFinite(Date.parse(value))?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(value)):'—';

const xml=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const bytes=(value:string)=>new TextEncoder().encode(value);
function crc32(data:Uint8Array){let crc=0xFFFFFFFF;for(const value of data){crc^=value;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0);}return (crc^0xFFFFFFFF)>>>0;}
function zip(files:Record<string,string>){
 const chunks:Uint8Array[]=[],directory:Uint8Array[]=[];let offset=0;
 for(const [name,content] of Object.entries(files)){
  const filename=bytes(name),data=bytes(content),crc=crc32(data);const local=new Uint8Array(30+filename.length+data.length),l=new DataView(local.buffer);
  l.setUint32(0,0x04034B50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,filename.length,true);local.set(filename,30);local.set(data,30+filename.length);
  const central=new Uint8Array(46+filename.length),c=new DataView(central.buffer);c.setUint32(0,0x02014B50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,filename.length,true);c.setUint32(42,offset,true);central.set(filename,46);
  chunks.push(local);directory.push(central);offset+=local.length;
 }
 const size=directory.reduce((sum,entry)=>sum+entry.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054B50,true);e.setUint16(8,directory.length,true);e.setUint16(10,directory.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);
 const output=new Uint8Array(offset+size+end.length);let position=0;for(const part of [...chunks,...directory,end]){output.set(part,position);position+=part.length;}return output;
}
export function driverWorkbook(drivers:DriverListItem[]){
 const rows=[['Họ tên','Email','Phương tiện','Biển số','Khu vực hoạt động','Trạng thái','Ngày tham gia'],...drivers.map(driver=>[driver.fullName||'',driver.username,driverVehicleLabel(driver),driver.licensePlate||'',driver.operatingArea||'',driverStatusLabels[driver.status],driverJoinedDate(driver.joinedAt)])];
 const worksheet=`<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="7" width="26" customWidth="1"/></cols><sheetData>${rows.map((row,index)=>`<row r="${index+1}">${row.map((value,column)=>`<c r="${String.fromCharCode(65+column)}${index+1}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
 return zip({
  '[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  '_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Tài xế" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml':worksheet,
 });
}
