import {useRef,useState} from 'react';
import {Modal,StyleSheet,Text,View} from 'react-native';
import {useAuth} from '../../contexts/auth-context';
import {adminRequest} from '../../services/admin-auth';
import {getOfficeDriver,type OfficeDriverDetail} from '../../services/admin-drivers';
import {Button,Choices,Field,Section,driverUi as ui} from './driver-controls';
import {driverAccountStatusOptions} from './driver-model';

const documentLabels=['Chờ duyệt','Đã duyệt','Từ chối','Cần bổ sung'];
export function DriverReview({detail,onUpdated,onError,scope='all'}:{detail:OfficeDriverDetail;onUpdated:(value:OfficeDriverDetail)=>void;onError:(message:string)=>void;scope?:'all'|'documents'|'vehicle'}){
 const {session}=useAuth();const user=session?.user;const allowed=(permission:string)=>!!user&&(user.isSuperAdmin||user.permissions.includes(permission));
 const [target,setTarget]=useState('driver'),[status,setStatus]=useState(''),[reason,setReason]=useState(''),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false);const lock=useRef(false);
 const documents=detail.onboarding.documents;const locked=detail.onboarding.profile.status===6;
 const allTargets=[...(allowed('drivers.review')?[{value:'driver',label:'Trạng thái tài khoản'}]:[]),...(!locked&&allowed('drivers.vehicles.review')&&detail.onboarding.vehicle?[{value:'vehicle',label:'Phương tiện'}]:[]),...(!locked&&allowed('drivers.documents.review')?[
  documents.identityCard&&{value:'1',label:'Căn cước'},documents.vehicleRegistration&&{value:'2',label:'Đăng ký xe'},documents.drivingLicense&&{value:'3',label:'Giấy phép lái xe'},documents.vehicleInspection&&{value:'4',label:'Đăng kiểm'}
 ].filter((value):value is {value:string;label:string}=>!!value):[])];
 const targets=allTargets.filter(target=>scope==='all'||scope==='vehicle'&&target.value==='vehicle'||scope==='documents'&&target.value!=='vehicle'&&target.value!=='driver');
 if(!targets.length)return null;
 const selected=targets.some(option=>option.value===target)?target:targets[0].value;
 const isDocument=selected!=='driver'&&selected!=='vehicle';
 const options=isDocument?[{value:'1',label:'Duyệt giấy tờ'},{value:'3',label:'Yêu cầu bổ sung'},{value:'2',label:'Từ chối'}]:selected==='vehicle'?[{value:'2',label:'Duyệt phương tiện'},{value:'3',label:'Yêu cầu bổ sung'},{value:'4',label:'Từ chối'},{value:'5',label:'Đình chỉ'}]:driverAccountStatusOptions.filter(option=>option.value!=='');
 const paper=isDocument?({'1':documents.identityCard,'2':documents.vehicleRegistration,'3':documents.drivingLicense,'4':documents.vehicleInspection} as const)[selected as '1'|'2'|'3'|'4']:null;
 async function apply(){if(lock.current||!options.some(option=>option.value===status))return;lock.current=true;setBusy(true);setConfirm(false);try{
  const id=detail.onboarding.profile.id;const route=selected==='driver'?'review':selected==='vehicle'?'vehicle/review':'documents/review';
  await adminRequest(`drivers/${id}/${route}`,'POST',isDocument?{kind:Number(selected),status:Number(status),rejectionReason:reason.trim()||null}:{status:Number(status)});
  onUpdated(await getOfficeDriver(id,undefined,false));setStatus('');setReason('');
 }catch(error){onError(error instanceof Error?error.message:'Chưa cập nhật được trạng thái.');}finally{lock.current=false;setBusy(false);}}
 return <Section title="Xử lý hồ sơ tài xế" description="Thao tác theo quyền được cấp. Yêu cầu bổ sung, từ chối hoặc tạm ngưng sẽ dừng hoạt động của tài xế.">
  <Choices label="Nội dung quản lý" options={targets} value={selected} onChange={value=>{setTarget(value);setStatus('');setReason('');}} disabled={busy}/>
  {paper&&<Text style={ui.muted}>Hiện tại: {documentLabels[Number(paper.status)]??'Chưa xác định'}</Text>}
  <Choices label="Chuyển trạng thái" options={options} value={status} onChange={setStatus} disabled={busy}/>
  {isDocument&&status!==''&&status!=='1'&&<Field label="Lý do yêu cầu bổ sung / từ chối" value={reason} onChange={value=>setReason(value.slice(0,1000))} disabled={busy}/>}
  <View style={ui.actions}><Button label={busy?'Đang cập nhật…':'Xác nhận cập nhật'} onPress={()=>setConfirm(true)} disabled={busy||!status||isDocument&&status!=='1'&&!reason.trim()}/></View>
  <Modal visible={confirm} transparent animationType="fade" onRequestClose={()=>setConfirm(false)}><View style={s.overlay}><View style={s.dialog}><Text style={ui.muted}>Xác nhận chuyển {targets.find(option=>option.value===selected)?.label.toLowerCase()} của {detail.onboarding.profile.fullName||detail.username} sang “{options.find(option=>option.value===status)?.label}”?</Text><View style={ui.actions}><Button secondary label="Quay lại" onPress={()=>setConfirm(false)}/><Button label="Xác nhận" onPress={()=>void apply()}/></View></View></View></Modal>
 </Section>;
}
const s=StyleSheet.create({overlay:{flex:1,backgroundColor:'#0B173B77',alignItems:'center',justifyContent:'center',padding:20},dialog:{width:'100%',maxWidth:480,backgroundColor:'#FFFFFF',borderRadius:16,padding:24,gap:20}});
