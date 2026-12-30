import type {OfficeDriverDetail,Paper} from '../../services/admin-drivers';

export const driverStatusLabels=['Bản nháp','Bản nháp','Bản nháp','Đang hoạt động','Bản nháp','Đình chỉ','Bị khóa'];
export const driverStatusColors=['#7A8299','#7A8299','#7A8299','#129664','#7A8299','#C77616','#D94962'];
export const driverAccountStatusOptions=[{value:'',label:'Tất cả'},{value:'3',label:'Đang hoạt động'},{value:'5',label:'Đình chỉ'},{value:'6',label:'Bị khóa'}];
export function newOfficeForm(version='1.0'){
 return {phoneNumber:'',bankCode:'',bankName:'',bankAccountNumber:'',bankAccountHolderName:'',fullName:'',avatarUrl:'',dateOfBirth:'',gender:'',operatingArea:'',vehicleType:1,brand:'',color:'',licensePlate:'',seatCount:'2',
 identityNumber:'',identityName:'',identityBirth:'',address:'',identityIssued:'',identityExpiry:'',identityFront:'',identityBack:'',
 licenseNumber:'',licenseClass:'',licenseIssued:'',licenseExpiry:'',licenseFront:'',licenseBack:'',registrationNumber:'',ownerName:'',regLicensePlate:'',engineNumber:'',chassisNumber:'',registrationIssued:'',registrationFront:'',registrationBack:'',
 inspectionNumber:'',inspectionDate:'',inspectionExpiry:'',inspectionFile:'',contractNumber:'',contractVersion:version,contractContent:'',contractFile:'',contractSignedDate:'',contractAccepted:false};
}
export type OfficeForm=ReturnType<typeof newOfficeForm>;
export type TextFieldKey=Exclude<keyof OfficeForm,'vehicleType'|'contractAccepted'>;
const value=(s:string)=>s.trim()||null;
export function normalizeDriverPhone(value:string){
 const number=value.trim().replace(/[ ().-]/g,'');
 if(value.length>32||/[\u0000-\u001f\u007f]/.test(value)||number&&!/^\+?\d{7,15}$/.test(number))throw Error('Nhập số điện thoại hợp lệ gồm 7–15 chữ số, có thể bắt đầu bằng dấu +.');
 return number;
}
export function validateCreateAccount(email:string,password:string,name:string,confirm:string){
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())||email.trim().length>100)return 'Nhập email đăng nhập hợp lệ.';
 if(name.trim().length<2||name.trim().length>150)return 'Nhập họ tên tài xế (2–150 ký tự).';
 if(password.length<12||new TextEncoder().encode(password).length>72)return 'Mật khẩu cần từ 12 ký tự và không quá 72 byte UTF-8.';
 if(password!==confirm)return 'Mật khẩu xác nhận chưa khớp.';return '';
}
export function officePayload(f:OfficeForm){
 const date=(s:string)=>{if(!s)return null;if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s+'T00:00:00Z'))||new Date(s+'T00:00:00Z').toISOString().slice(0,10)!==s)throw Error('Kiểm tra ngày theo mẫu năm-tháng-ngày, ví dụ 2026-12-29.');return s;};
 const signed=date(f.contractSignedDate);
 const bank=f.bankCode.trim()||f.bankAccountNumber.trim()||f.bankAccountHolderName.trim()?{bankCode:f.bankCode.trim(),accountNumber:f.bankAccountNumber.trim(),accountHolderName:f.bankAccountHolderName.trim()}:null;
 if(bank&&(!bank.bankCode||bank.bankCode.length>20||!/^\d{1,50}$/.test(bank.accountNumber)||!bank.accountHolderName||bank.accountHolderName.length>150||/[\u0000-\u001f\u007f]/.test(bank.accountHolderName)))throw Error('Chọn ngân hàng, nhập số tài khoản hợp lệ (tối đa 50 chữ số) và tên chủ tài khoản (tối đa 150 ký tự).');
 return {bank,profile:{fullName:value(f.fullName),phoneNumber:normalizeDriverPhone(f.phoneNumber),avatarUrl:value(f.avatarUrl),dateOfBirth:date(f.dateOfBirth),gender:f.gender===''?null:Number(f.gender),operatingArea:value(f.operatingArea)},
 vehicle:{vehicleType:f.vehicleType,brand:value(f.brand),color:value(f.color),licensePlate:value(f.licensePlate),seatCount:f.seatCount?Number(f.seatCount):null},
 personalDocuments:{identityCard:{number:value(f.identityNumber),fullName:value(f.identityName),dateOfBirth:date(f.identityBirth),address:value(f.address),issuedDate:date(f.identityIssued),expiryDate:date(f.identityExpiry),frontImageUrl:value(f.identityFront),backImageUrl:value(f.identityBack)},
 drivingLicense:{licenseNumber:value(f.licenseNumber),licenseClass:value(f.licenseClass),issuedDate:date(f.licenseIssued),expiryDate:date(f.licenseExpiry),frontImageUrl:value(f.licenseFront),backImageUrl:value(f.licenseBack)},
 contract:{contractNumber:value(f.contractNumber),version:f.contractVersion,fileUrl:value(f.contractFile),isAccepted:f.contractAccepted}},
 vehicleDocuments:{vehicleRegistration:{registrationNumber:value(f.registrationNumber),ownerName:value(f.ownerName),licensePlate:value(f.regLicensePlate),engineNumber:value(f.engineNumber),chassisNumber:value(f.chassisNumber),issuedDate:date(f.registrationIssued),frontImageUrl:value(f.registrationFront),backImageUrl:value(f.registrationBack)},
 vehicleInspection:f.vehicleType===2?{certificateNumber:value(f.inspectionNumber),inspectionDate:date(f.inspectionDate),expiryDate:date(f.inspectionExpiry),documentUrl:value(f.inspectionFile)}:null},
 contractContent:f.contractContent||null,contractSignedAt:signed?new Date(signed+'T00:00:00+07:00').toISOString():null};
}
export function officeFormFromDetail(d:OfficeDriverDetail):OfficeForm{
 const {profile:p,vehicle:v,documents:docs}=d.onboarding;const i=docs.identityCard,l=docs.drivingLicense,r=docs.vehicleRegistration,e=docs.vehicleInspection,c=docs.contract;
 const s=(o:Paper|null|undefined,key:string)=>String(o?.[key]??'');
 return {...newOfficeForm(d.contractVersion),phoneNumber:p.phoneNumber??'',bankCode:d.bank?.bankCode??'',bankName:d.bank?.bankName??'',bankAccountNumber:d.bank?.accountNumber??'',bankAccountHolderName:d.bank?.accountHolderName??'',fullName:p.fullName??'',avatarUrl:p.avatarUrl??'',dateOfBirth:p.dateOfBirth??'',gender:p.gender==null?'':String(p.gender),operatingArea:p.operatingArea??'',vehicleType:v?.vehicleType??1,brand:v?.brand??'',color:v?.color??'',licensePlate:v?.licensePlate??'',seatCount:String(v?.seatCount??2),
 identityNumber:s(i,'number'),identityName:s(i,'fullName'),identityBirth:s(i,'dateOfBirth'),address:s(i,'address'),identityIssued:s(i,'issuedDate'),identityExpiry:s(i,'expiryDate'),identityFront:s(i,'frontImageUrl'),identityBack:s(i,'backImageUrl'),
 licenseNumber:s(l,'licenseNumber'),licenseClass:s(l,'licenseClass'),licenseIssued:s(l,'issuedDate'),licenseExpiry:s(l,'expiryDate'),licenseFront:s(l,'frontImageUrl'),licenseBack:s(l,'backImageUrl'),registrationNumber:s(r,'registrationNumber'),ownerName:s(r,'ownerName'),regLicensePlate:s(r,'licensePlate'),engineNumber:s(r,'engineNumber'),chassisNumber:s(r,'chassisNumber'),registrationIssued:s(r,'issuedDate'),registrationFront:s(r,'frontImageUrl'),registrationBack:s(r,'backImageUrl'),
 inspectionNumber:s(e,'certificateNumber'),inspectionDate:s(e,'inspectionDate'),inspectionExpiry:s(e,'expiryDate'),inspectionFile:s(e,'documentUrl'),contractNumber:s(c,'contractNumber'),contractVersion:s(c,'version')||d.contractVersion,contractContent:s(c,'content'),contractFile:s(c,'fileUrl'),contractSignedDate:c?.signedAt?new Date(Date.parse(String(c.signedAt))+7*3600000).toISOString().slice(0,10):'',contractAccepted:c?.isAccepted===true};
}
export function contractTemplate(f:OfficeForm,organization:{company:string;address:string;representative:string}){
 const blank='________________________';
 return `HỢP ĐỒNG HỢP TÁC TÀI XẾ\nSố: ${f.contractNumber||blank} · Phiên bản: ${f.contractVersion}\n\nNgày ký: ${f.contractSignedDate||blank}\n\nBÊN A — ĐƠN VỊ KÝ KẾT\nTên đơn vị: ${organization.company||blank}\nĐịa chỉ: ${organization.address||blank}\nNgười đại diện / chức vụ: ${organization.representative||blank}\n\nBÊN B — TÀI XẾ\nHọ tên: ${f.fullName||blank}\nNgày sinh: ${f.dateOfBirth||blank}\nCăn cước: ${f.identityNumber||blank}\nĐịa chỉ: ${f.address||blank}\nEmail đăng nhập: [điền email tài xế]\n\nPHƯƠNG TIỆN HỢP TÁC\nLoại xe: ${f.vehicleType===1?'Xe máy':'Ô tô'} · Hãng: ${f.brand||blank} · Màu: ${f.color||blank}\nBiển số: ${f.licensePlate||blank}\nKhu vực hoạt động: ${f.operatingArea||blank}\n\nNỘI DUNG THỎA THUẬN\n1. Phạm vi và thời hạn hợp tác: ${blank}\n2. Thù lao, phí dịch vụ, kỳ thanh toán và đối soát: ${blank}\n3. Quyền và nghĩa vụ của đơn vị: ${blank}\n4. Quyền và nghĩa vụ của tài xế: ${blank}\n5. Quản lý hồ sơ, dữ liệu và bảo mật: ${blank}\n6. Tạm dừng, chấm dứt và xử lý phát sinh: ${blank}\n7. Các thỏa thuận khác: ${blank}\n\nHai bên kiểm tra thông tin và nội dung trước khi ký. Mỗi bên giữ một bản đã ký.\n\nĐẠI DIỆN BÊN A                         TÀI XẾ — BÊN B\n(Ký, ghi rõ họ tên)                    (Ký, ghi rõ họ tên)\n\n\n\nNhân viên tiếp nhận: ${blank}`;
}
export function contractPrintHtml(content:string){
 const escaped=content.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Hợp đồng tài xế</title><style>@page{size:A4;margin:20mm}body{font-family:Arial,sans-serif;font-size:12pt;line-height:1.6;color:#111}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}</style></head><body><pre>${escaped}</pre></body></html>`;
}
