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

test('office bank fields round trip and preserve leading zeroes',()=>{
 const form={...newOfficeForm(),bankCode:'VCB',bankAccountNumber:'00123456789',bankAccountHolderName:' NGUYEN VAN A '};
 assert.deepEqual(officePayload(form).bank,{bankCode:'VCB',accountNumber:'00123456789',accountHolderName:'NGUYEN VAN A'});
 const detail={contractVersion:'1.0',bank:{bankCode:'VCB',bankName:'Vietcombank',accountNumber:'00123456789',accountHolderName:'NGUYEN VAN A'},onboarding:{profile:{},vehicle:null,documents:{}}};
 const saved=officeFormFromDetail(detail);
 assert.equal(saved.bankCode,'VCB');assert.equal(saved.bankAccountNumber,'00123456789');assert.equal(saved.bankAccountHolderName,'NGUYEN VAN A');
});

test('bank is optional in a draft but partial or invalid bank details cannot be saved',()=>{
 assert.equal(officePayload(newOfficeForm()).bank,null);
 for(const values of [{bankCode:'VCB'},{bankAccountNumber:'123'},{bankCode:'VCB',bankAccountNumber:'12x',bankAccountHolderName:'NAME'},{bankCode:'VCB',bankAccountNumber:'1'.repeat(51),bankAccountHolderName:'NAME'}]){
  assert.throws(()=>officePayload({...newOfficeForm(),...values}),/ngân hàng|tài khoản/i);
 }
});

test('driver phone numbers round trip as text, allow formatting, and reject malformed input',()=>{
 const form={...newOfficeForm(),phoneNumber:'090 123 4567'};
 assert.equal(officePayload(form).profile.phoneNumber,'0901234567');
 const detail={contractVersion:'1.0',onboarding:{profile:{phoneNumber:'0901234567'},vehicle:null,documents:{}}};
 assert.equal(officeFormFromDetail(detail).phoneNumber,'0901234567');
 assert.equal(officePayload(newOfficeForm()).profile.phoneNumber,'');
 for(const phoneNumber of ['abc','123','+1234567890123456','090\n1234567'])assert.throws(()=>officePayload({...form,phoneNumber}),/điện thoại/i);
});
