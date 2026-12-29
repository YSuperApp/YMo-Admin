import {useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Modal,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Save from 'lucide-react-native/icons/save';
import {colors,fonts} from '../../constants/theme';
import {activateOfficeDriver,createOfficeDriver,getOfficeDriver,saveOfficeDriver,uploadOfficeFile,type OfficeDriverDetail} from '../../services/admin-drivers';
import {Button,Check,Section,driverUi as ui} from './driver-controls';
import {DriverFormSections} from './driver-form-sections';
import {DriverReview} from './driver-review';
import {DriverCreateAccount} from './driver-create-account';
import {DriverIntakeHeader,DriverIntakeSteps,intakeUi} from './driver-intake-ui';
import {TableButton} from './driver-table-controls';
import {newOfficeForm,officeFormFromDetail,officePayload,validateCreateAccount,type TextFieldKey} from './driver-model';

export function DriverEditor({driverId,canRegister,onClose,onChanged,initialStep=0,forceReadOnly=false}:{driverId:string|null;canRegister:boolean;onClose:()=>void;onChanged:()=>void;initialStep?:number;forceReadOnly?:boolean}){
 const compact=useWindowDimensions().width<700;
 const [detail,setDetail]=useState<OfficeDriverDetail|null>(null),[form,setForm]=useState(newOfficeForm),[step,setStep]=useState(initialStep);
 const [loading,setLoading]=useState(!!driverId),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[fullName,setFullName]=useState('');
 const [originals,setOriginals]=useState(false),[confirm,setConfirm]=useState(false),[dirty,setDirty]=useState(false),[leave,setLeave]=useState(false);
 const lock=useRef(false);
 useEffect(()=>{if(!driverId)return;const scope=new AbortController();void getOfficeDriver(driverId,scope.signal,canRegister).then(value=>{if(!scope.signal.aborted){setDetail(value);setForm(officeFormFromDetail(value));}}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được hồ sơ.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});return()=>scope.abort();},[driverId,canRegister]);
 const id=detail?.onboarding.profile.id;
 const readOnly=!!detail&&(forceReadOnly||!detail.editable||!canRegister),disabled=busy||readOnly;
 function change(key:TextFieldKey,value:string){setForm(previous=>({...previous,[key]:value}));setDirty(true);setMessage('');}
 async function run(action:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setError('');setMessage('');try{await action();}catch(failure){setError(failure instanceof Error?failure.message:'Chưa lưu được hồ sơ.');}finally{lock.current=false;setBusy(false);}}
 async function create(){const issue=validateCreateAccount(email,password,fullName,confirmPassword);if(issue){setError(issue);return;}await run(async()=>{const value=await createOfficeDriver({username:email.trim(),password,fullName:fullName.trim()});setPassword('');setConfirmPassword('');setDetail(value);setForm(officeFormFromDetail(value));setMessage('Đã tạo tài khoản và hồ sơ nháp. Tiếp tục nhập thông tin tài xế.');onChanged();});}
 async function save(){if(!id)return;await run(async()=>{const value=await saveOfficeDriver(id,officePayload(form));setDetail(value);setForm(officeFormFromDetail(value));setDirty(false);setMessage('Đã lưu hồ sơ.');onChanged();});}
 async function upload(key:TextFieldKey,file:File){if(key==='avatarUrl'&&(file.size>5*1024*1024||!/^image\/(jpeg|png|webp)$/.test(file.type))){setError('Chọn ảnh chân dung JPG, PNG hoặc WebP tối đa 5 MB.');return;}if(!id||file.size>10*1024*1024){setError('Chọn file JPEG, PNG, WebP hoặc PDF tối đa 10 MB.');return;}await run(async()=>{const keyValue=await uploadOfficeFile(id,file);change(key,keyValue);setMessage('Đã tải file. Bấm Lưu nháp để gắn file vào hồ sơ tài xế.');});}
 async function activate(){if(!id||!originals||!form.contractAccepted)return;setConfirm(false);await run(async()=>{
  const saved=await saveOfficeDriver(id,officePayload(form));setDetail(saved);setForm(officeFormFromDetail(saved));setDirty(false);
  if(saved.issues.length)throw Error(saved.issues[0].message);
  const value=await activateOfficeDriver(id);setDetail(value);setForm(officeFormFromDetail(value));setMessage('Đã kích hoạt tài xế. Tài xế có thể đăng nhập ứng dụng bằng tài khoản đã tạo.');onChanged();
 });}
 function close(){if(busy)return;if(dirty)setLeave(true);else onClose();}
 if(!driverId&&!detail)return <DriverCreateAccount fullName={fullName} email={email} password={password} confirmPassword={confirmPassword} busy={busy} canRegister={canRegister} error={error} onName={setFullName} onEmail={setEmail} onPassword={setPassword} onConfirmPassword={setConfirmPassword} onCancel={close} onSubmit={()=>void create()}/>;
 return <View style={s.root}>
  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[intakeUi.page,compact&&intakeUi.compactPage]}>
   <DriverIntakeHeader status={detail?.onboarding.profile.status} busy={busy} onClose={close}/>
   {!!error&&<Text accessibilityRole="alert" style={ui.error}>{error}</Text>}{!!message&&<Text accessibilityLiveRegion="polite" style={ui.message}>{message}</Text>}
   {loading?<ActivityIndicator color={colors.primary}/>:!detail?<View style={ui.actions}><Button secondary label="Về danh sách tài xế" onPress={onClose}/></View>:<>
    <DriverIntakeSteps step={step} busy={busy} onChange={setStep}/>
    {readOnly&&<Text style={ui.message}>{forceReadOnly?'Hồ sơ đang ở chế độ xem.':!canRegister?'Thông tin hồ sơ đã lưu. Các thao tác quản lý hiển thị theo quyền được cấp.':!detail.officeRegistration?'Hồ sơ hiện có của tài xế. Bạn có thể xem thông tin và giấy tờ đã lưu.':detail.onboarding.profile.status===3?'Tài xế đã được kích hoạt. Hồ sơ này đang ở chế độ xem.':'Hồ sơ hiện không ở trạng thái cho phép chỉnh sửa.'}</Text>}
    <DriverFormSections step={step} form={form} driverId={id!} email={detail.username} disabled={disabled} readOnly={readOnly} change={change} setVehicle={value=>{setForm(previous=>({...previous,vehicleType:value,seatCount:value===1?'2':'4'}));setDirty(true);}} acceptContract={()=>{setForm(previous=>({...previous,contractAccepted:!previous.contractAccepted}));setDirty(true);}} upload={(key,file)=>void upload(key,file)} onError={setError}/>
    {!canRegister&&<DriverReview detail={detail} onUpdated={value=>{setDetail(value);setForm(officeFormFromDetail(value));setError('');setMessage('Đã cập nhật hồ sơ tài xế.');onChanged();}} onError={setError}/>}
    {!readOnly&&step===3&&<Section title="Xác nhận đăng ký tại trụ sở">
     <Check label="Đã đối chiếu đầy đủ giấy tờ gốc với tài xế tại trụ sở" checked={originals} onChange={()=>setOriginals(!originals)} disabled={busy}/>
     <Text style={ui.muted}>Sau khi xác nhận, hồ sơ và phương tiện được duyệt, tài khoản chuyển sang hoạt động. Tài xế tự đăng nhập để bắt đầu làm việc.</Text>
     <View style={ui.actions}><Button label="Xác nhận và kích hoạt tài xế" onPress={()=>setConfirm(true)} disabled={busy||!originals||!form.contractAccepted||!form.contractFile||!form.contractContent.trim()}/></View>
    </Section>}
    {!readOnly&&detail.issues.length>0&&<View style={s.issues}><Text style={s.issuesTitle}>Hồ sơ còn cần hoàn thiện</Text>{detail.issues.map(issue=><Text key={issue.code} style={s.issue}>• {issue.message}</Text>)}<Text style={ui.muted}>Danh sách cập nhật sau khi lưu hồ sơ.</Text></View>}
    <View style={s.bottom}>
     <TableButton label="Quay lại danh sách" icon={ArrowLeft} onPress={close} disabled={busy}/>
     <View style={ui.actions}>
      {step>0&&<TableButton label="Bước trước" icon={ArrowLeft} onPress={()=>setStep(step-1)} disabled={busy}/>}
      {!readOnly&&<TableButton label={busy?'Đang lưu…':'Lưu nháp'} icon={Save} onPress={()=>void save()} disabled={busy}/>}
      {step<3&&<TableButton label="Bước tiếp theo" icon={ArrowRight} primary onPress={()=>setStep(step+1)} disabled={busy}/>}
     </View>
    </View>
   </>}
  </ScrollView>
  <Modal transparent visible={confirm||leave} animationType="fade" onRequestClose={()=>{setConfirm(false);setLeave(false);}}><View style={s.backdrop}><View style={s.dialog}>
   <Text style={s.dialogTitle}>{leave?'Rời hồ sơ chưa lưu?':'Kích hoạt tài xế?'}</Text><Text style={s.dialogBody}>{leave?'Các thay đổi chưa lưu sẽ không được ghi nhận.':`Xác nhận đã kiểm tra bản gốc và hợp đồng có chữ ký của ${form.fullName}. Tài khoản ${detail?.username} sẽ được kích hoạt.`}</Text>
   <View style={ui.actions}><Button secondary label="Quay lại" onPress={()=>{setConfirm(false);setLeave(false);}}/><Button label={leave?'Rời hồ sơ':'Xác nhận kích hoạt'} onPress={()=>{if(leave){setLeave(false);onClose();}else void activate();}}/></View>
  </View></View></Modal>
 </View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#EFF5FF'},issues:{padding:16,gap:7,backgroundColor:'#FFFAEE',borderRadius:12},issuesTitle:{fontFamily:fonts.semibold,fontSize:12,color:'#98711D'},issue:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#8C773C'},bottom:intakeUi.footer,backdrop:{flex:1,backgroundColor:'#0B173B77',justifyContent:'center',alignItems:'center',padding:20},dialog:{width:'100%',maxWidth:460,padding:24,borderRadius:16,backgroundColor:'#FFFFFF',gap:18},dialogTitle:{fontFamily:fonts.bold,fontSize:19,color:colors.ink},dialogBody:{fontFamily:fonts.regular,fontSize:13,lineHeight:22,color:'#68708C'}});
