import {driverStatusLabels} from './driver-model';

export const detailTabs=[{id:'general',label:'Thông tin chung'},{id:'vehicle',label:'Phương tiện'},{id:'documents',label:'Giấy tờ'},{id:'wallet',label:'Tài khoản & ví'},{id:'trips',label:'Chuyến đi'},{id:'notes',label:'Ghi chú'},{id:'history',label:'Lịch sử'}] as const;
export type DetailTab=typeof detailTabs[number]['id'];
function validDate(value:string|null|undefined):value is string{return !!value&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;}
export function profileDate(value:string|null|undefined){return validDate(value)?value.split('-').reverse().join('/'):'—';}
export function driverAge(birth:string|null|undefined,now=new Date()){
 if(!validDate(birth))return null;
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const part=(type:string)=>Number(parts.find(p=>p.type===type)?.value);const [year,month,day]=birth.split('-').map(Number);
 const age=part('year')-year-(part('month')<month||part('month')===month&&part('day')<day?1:0);return age>=0&&age<150?age:null;
}
export const genderLabel=(value:number|null|undefined)=>value===1?'Nam':value===2?'Nữ':value===3?'Khác':'Chưa khai báo';
export const activityLabels:Record<string,string>={'driver.office.create':'Tạo hồ sơ tài xế','driver.office.save':'Lưu hồ sơ đăng ký','driver.office.activate':'Kích hoạt tài xế','driver.profile.update':'Cập nhật hồ sơ','driver.account.review':'Cập nhật trạng thái tài khoản','driver.vehicle.review':'Xét duyệt phương tiện','driver.document.review':'Xét duyệt giấy tờ','driver.note.add':'Thêm ghi chú nội bộ'};
export function activityStatus(action:string,status:number|null){if(status==null)return '';return action==='driver.account.review'?driverStatusLabels[status]||'':action==='driver.document.review'?['Chờ duyệt','Đã duyệt','Từ chối','Cần bổ sung'][status]||'':action==='driver.vehicle.review'?['Bản nháp','Chờ duyệt','Đã duyệt','Cần bổ sung','Từ chối','Đình chỉ'][status]||'':'';}
