import test from 'node:test';
import assert from 'node:assert/strict';
import {newOfficeForm,officePayload,officeFormFromDetail,contractTemplate,contractPrintHtml,validateCreateAccount,driverAccountStatusOptions,driverStatusLabels} from '../src/features/drivers/driver-model.ts';

test('account filters expose active, suspended and locked; incomplete registrations display as drafts',()=>{
 assert.deepEqual(driverAccountStatusOptions,[{value:'',label:'Tất cả'},{value:'3',label:'Đang hoạt động'},{value:'5',label:'Đình chỉ'},{value:'6',label:'Bị khóa'}]);
 for(const status of [0,1,2,4])assert.equal(driverStatusLabels[status],'Bản nháp');
 assert.equal(driverStatusLabels[5],'Đình chỉ');assert.equal(driverStatusLabels[6],'Bị khóa');
});

test('create validation follows real driver email/password rules and never trims the password',()=>{
 assert.ok(validateCreateAccount('bad','short','Name','short'));
 assert.ok(validateCreateAccount('driver@example.test','x'.repeat(12),'Name','mismatch'));
 assert.equal(validateCreateAccount('driver@example.test','Twelve-chars! ','Name','Twelve-chars! '),'');
 assert.ok(validateCreateAccount('driver@example.test','đ'.repeat(40),'Name','đ'.repeat(40)));
});
test('office payload maps existing profile, vehicle, paper and contract shapes without review fields',()=>{
 const form={...newOfficeForm('1.0'),fullName:' Driver ',dateOfBirth:'1995-01-02',gender:'1',vehicleType:1,seatCount:'2',contractContent:'Exact prepared terms',contractAccepted:true,contractSignedDate:'2026-12-21'};
 const payload=officePayload(form);
 assert.equal(payload.profile.fullName,'Driver');assert.equal(payload.profile.dateOfBirth,'1995-01-02');assert.equal(payload.vehicle.seatCount,2);
 assert.equal(payload.contractContent,'Exact prepared terms');assert.equal(payload.personalDocuments.contract.isAccepted,true);
 assert.equal(payload.contractSignedAt,'2026-12-20T17:00:00.000Z');
 assert.ok(!('status' in payload.profile));assert.equal(payload.profile.avatarUrl,null);
 assert.equal(payload.vehicleDocuments.vehicleInspection,null);
});
test('contract print escapes entered content and drafting includes saved driver and vehicle fields',()=>{
 const form={...newOfficeForm('1.0'),fullName:'Driver <script>alert(1)</script>',licensePlate:'59-A1 12345',contractNumber:'OFFICE-01',identityNumber:'Synthetic-ID'};
 const text=contractTemplate(form,{company:'Office Company',address:'Office address',representative:'Representative'});
 assert.ok(text.includes('OFFICE-01'));assert.ok(text.includes('59-A1 12345'));assert.ok(text.includes('Office Company'));
 const html=contractPrintHtml(text);assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));
});
test('existing contract content survives detail-to-form conversion',()=>{
 const detail={contractVersion:'1.0',onboarding:{profile:{fullName:'Driver'},vehicle:null,documents:{contract:{content:'Signed prepared terms',version:'1.0',isAccepted:true,signedAt:'2026-12-20T17:00:00Z'}}}};
 const form=officeFormFromDetail(detail);assert.equal(form.contractContent,'Signed prepared terms');assert.equal(form.contractAccepted,true);assert.equal(form.contractSignedDate,'2026-12-21');
});
