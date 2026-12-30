import {router} from 'expo-router';
import {useEffect,useId,useRef,useState} from 'react';
import {ActivityIndicator,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import Upload from 'lucide-react-native/icons/upload';
import Check from 'lucide-react-native/icons/check';
import X from 'lucide-react-native/icons/x';
import Wallet from 'lucide-react-native/icons/wallet';
import Landmark from 'lucide-react-native/icons/landmark';
import Home from 'lucide-react-native/icons/house';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import type {Section} from '../../constants/dashboard';
import {colors,fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {acceptWithdrawal,completeWithdrawal,getWithdrawalDetail,rejectWithdrawal,uploadWithdrawalProof,type WithdrawalDetail} from '../../services/admin-withdrawals';
import {TableButton} from '../drivers/driver-table-controls';
import {WithdrawalProofDropZone,WithdrawalSectionHeading,WithdrawalSummary,WithdrawalTransferCard} from './withdrawal-detail-parts';
import {WithdrawalProofPreview} from './withdrawal-proof-preview';

const time=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
function Info({label,value}:{label:string;value:string}){return <View style={s.info}><Text style={s.label}>{label}</Text><Text selectable style={s.value}>{value}</Text></View>;}

export function WithdrawalDetailsWorkspace({id}:{id:string}){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,mobile=width<700;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false);
 const [data,setData]=useState<WithdrawalDetail|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [rejecting,setRejecting]=useState(false),[reason,setReason]=useState(''),[reference,setReference]=useState('');
 const mutation=useRef(false),input=useRef<HTMLInputElement|null>(null),fileId=useId();
 useEffect(()=>{
  if(!allowed)return;const scope=new AbortController();
  const timer=setTimeout(()=>{setLoading(true);setError('');void getWithdrawalDetail(id,scope.signal).then(value=>{if(!scope.signal.aborted){setData(value);setReference(value.request.transferReference??'');}}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được yêu cầu.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});},0);
  return()=>{clearTimeout(timer);scope.abort();};
 },[id,allowed]);
 function navigate(section:Section){setDrawer(false);if(section==='withdrawals'){router.push('/withdrawals');return;}if(section==='trips'||section==='drivers'||section==='driver-registration'||section==='consultation'||section==='platform-fee'){router.push(section==='trips'?'/trips':section==='drivers'?'/drivers':section==='consultation'?'/consultation':section==='platform-fee'?'/platform-fee':'/driver-registration');return;}router.push({pathname:'/dashboard',params:{section}});}
 async function act(operation:()=>Promise<WithdrawalDetail>,message:string){
  if(mutation.current)return;mutation.current=true;setBusy(true);setError('');setNotice('');
  try{const next=await operation();setData(next);setRejecting(false);setNotice(message);}catch(failure){setError(failure instanceof Error?failure.message:'Không thể cập nhật yêu cầu.');}
  finally{mutation.current=false;setBusy(false);}
 }
 function upload(file:File){if(file.size>10*1024*1024||!(/\.(png|jpe?g|webp)$/i.test(file.name))){setError('Chọn ảnh JPEG, PNG hoặc WebP, tối đa 10 MB.');return;}void act(()=>uploadWithdrawalProof(id,file),'');}
 if(!user)return null;
 const row=data?.request,wide=desktop&&!!data?.canProcess;
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="withdrawals" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><View pointerEvents="none" style={s.backdrop}><LinearGradient colors={['#F0F5FF','#F8FAFF','#EDF4FF']} style={StyleSheet.absoluteFill}/></View><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,mobile&&s.compact]}>
    <View role="navigation" accessibilityLabel="Đường dẫn trang" style={s.breadcrumb}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại danh sách yêu cầu rút tiền" disabled={busy} onPress={()=>router.push('/withdrawals')} style={s.crumbLink}><Home size={15} color="#0866FF" strokeWidth={1.8}/><Text style={s.crumbText}>Yêu cầu rút tiền</Text></Pressable><ChevronRight size={14} color="#8195B2"/><Text style={s.crumbCurrent}>Chi tiết yêu cầu</Text></View>
    <View style={s.heading}><View style={s.headingLead}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại danh sách yêu cầu" disabled={busy} onPress={()=>router.push('/withdrawals')} style={s.headerIcon}><Wallet size={23} color="#FFFFFF" strokeWidth={1.6}/></Pressable><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>Chi tiết yêu cầu rút tiền</Text><Text style={s.pageSubtitle}>Xem thông tin, xác nhận chuyển khoản và xử lý yêu cầu rút tiền của tài xế.</Text></View></View></View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Tài khoản chưa được cấp quyền xử lý yêu cầu rút tiền.</Text>:<>
     {!!error&&<Text accessibilityRole="alert" style={s.errorBox}>{error}</Text>}{!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
     {loading?<View style={s.loading}><ActivityIndicator color="#0866FF"/><Text style={s.muted}>Đang tải yêu cầu…</Text></View>:data&&row&&<View style={[s.detailLayout,wide&&s.detailLayoutWide]}><View style={[s.detailMain,wide&&s.detailMainWide]}>
      <WithdrawalSummary data={data} compact={width<1280}/>
      {row.status==='Pending'&&<View style={s.card}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Xử lý yêu cầu</Text>{!rejecting?<><Text style={s.muted}>Chấp nhận để nhận xử lý và xem thông tin chuyển khoản.</Text><View style={s.actions}><TableButton primary icon={Check} label={busy?'Đang xử lý…':'Chấp nhận'} disabled={busy} onPress={()=>void act(()=>acceptWithdrawal(id),'Đã nhận xử lý yêu cầu. Kiểm tra thông tin trước khi chuyển tiền.')}/><TableButton icon={X} label="Từ chối" disabled={busy} onPress={()=>setRejecting(true)}/></View></>:<><Text style={s.label}>Lý do từ chối *</Text><TextInput accessibilityLabel="Lý do từ chối yêu cầu rút tiền" multiline maxLength={1000} editable={!busy} value={reason} onChangeText={setReason} placeholder="Nhập lý do để thông báo cho tài xế…" placeholderTextColor="#98A4B5" style={s.reason}/><Text style={s.meta}>Khoản tiền đang giữ sẽ được hoàn về số dư khả dụng.</Text><View style={s.actions}><TableButton label="Quay lại" disabled={busy} onPress={()=>setRejecting(false)}/><TableButton primary label="Xác nhận từ chối" disabled={busy||!reason.trim()} onPress={()=>void act(()=>rejectWithdrawal(id,reason.trim()),'Đã từ chối và hoàn tiền đang giữ cho tài xế.')}/></View></>}</View>}
      {row.status==='Processing'&&!data.canProcess&&<View style={s.card}><Text style={s.cardTitle}>{data.handledByName?`${data.handledByName} đang xử lý yêu cầu`:'Yêu cầu cần người nhận xử lý'}</Text>{!data.handledByAdminId&&<TableButton primary label="Nhận xử lý" disabled={busy} onPress={()=>void act(()=>acceptWithdrawal(id),'Đã nhận xử lý yêu cầu.')}/>}</View>}
      {data.canProcess&&<>
       <View style={s.card}><WithdrawalSectionHeading icon={Upload} title="Xác nhận chuyển khoản" subtitle="Tải ảnh biên lai/chứng từ chuyển khoản để xác minh việc rút tiền."/>
        <WithdrawalProofDropZone disabled={busy} onChoose={()=>input.current?.click()} onFile={upload}>{data.proofKey?<WithdrawalProofPreview id={id} proofKey={data.proofKey} compact/>:null}</WithdrawalProofDropZone>
        {Platform.OS==='web'&&<input id={fileId} ref={input} type="file" accept=".jpg,.jpeg,.png,.webp" aria-label="Ảnh chuyển khoản" disabled={busy} style={{display:'none'}} onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value='';if(file)upload(file);}}/>}
        <View style={s.uploadActions}><TableButton label={busy?'Đang xử lý…':data.proofKey?'Thay ảnh chuyển khoản':'Tải ảnh chuyển khoản'} icon={Upload} disabled={busy} onPress={()=>input.current?.click()}/><Text style={s.meta}>JPG, PNG, WEBP · Tối đa 10 MB</Text></View>
        <View style={s.field}><Text style={s.label}>Mã giao dịch ngân hàng (không bắt buộc)</Text><View style={s.inputFrame}><Landmark size={16} color="#95A6C0"/><TextInput accessibilityLabel="Mã giao dịch ngân hàng" editable={!busy} value={reference} onChangeText={setReference} maxLength={150} placeholder="Nhập mã giao dịch…" placeholderTextColor="#98A4B5" style={s.input}/></View></View>
        <View style={s.completeFooter}><TableButton primary label={busy?'Đang xử lý…':'Xác nhận chuyển khoản'} icon={Check} disabled={busy||!data.proofKey||!data.bank} onPress={()=>{if(data.proofKey&&data.bank)void act(()=>completeWithdrawal(id,{proofKey:data.proofKey!,bankId:data.bank!.id,bankUpdatedAt:data.bank!.updatedAt,transferReference:reference.trim()}),'Đã xác nhận chuyển khoản thành công.');}}/></View>
       </View>
      </>}
      {row.status==='Completed'&&<View style={s.card}><View style={s.summary}><Text style={s.cardTitle}>Đã xác nhận chuyển tiền</Text><Text style={s.muted}>{row.completedAt?time(row.completedAt):''}</Text></View>{row.transferReference&&<Info label="Mã giao dịch ngân hàng" value={row.transferReference}/>}<View style={s.paymentGrid}>{data.bank&&<View style={s.paymentCard}><Info label="Ngân hàng thụ hưởng trong hồ sơ" value={data.bank.bankName}/><Info label="Số tài khoản" value={data.bank.accountNumber}/><Info label="Chủ tài khoản" value={data.bank.accountHolderName}/></View>}<View style={s.proofCard}>{data.proofKey?<WithdrawalProofPreview id={id} proofKey={data.proofKey}/>:<Text style={s.muted}>Ảnh chứng từ chưa khả dụng.</Text>}</View></View></View>}
      {row.status==='Rejected'&&<View style={s.card}><Text style={s.cardTitle}>Lý do từ chối</Text><Text selectable style={s.value}>{row.note||'Chưa có ghi chú.'}</Text><Text style={s.muted}>Khoản tiền đang giữ đã được hoàn về ví tài xế.</Text></View>}
     </View>
      {data.canProcess&&<View style={[s.transferSide,wide&&s.transferSideWide]}><WithdrawalTransferCard data={data}/></View>}
     </View>}
    </>}
   </ScrollView>
  </View></View>{!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="withdrawals" onNavigate={navigate} width={250}/>}</SafeAreaView>;
}

const s=StyleSheet.create({
 breadcrumb:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:12,paddingVertical:8},crumbLink:{flexDirection:'row',alignItems:'center',gap:9,minHeight:28},crumbText:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#34659B'},crumbCurrent:{fontFamily:fonts.semibold,fontSize:12,lineHeight:20,color:'#213A5A'},
 screen:{flex:1,backgroundColor:'#F1F6FF'},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0,overflow:'hidden'},backdrop:{position:'absolute',top:0,right:0,bottom:0,left:0,backgroundColor:'#F3F7FF',overflow:'hidden'},
 content:{padding:20,gap:14,width:'100%',maxWidth:1440,alignSelf:'center',paddingBottom:32},compact:{padding:12},heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},headingLead:{flexDirection:'row',alignItems:'center',gap:12,flex:1,minWidth:220},headerIcon:{width:42,height:42,borderRadius:12,backgroundColor:'#0866FF',borderWidth:1,borderColor:'#4A9AFF',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 12px #0866FF26'},headingCopy:{gap:3,flex:1,minWidth:0},title:{fontFamily:fonts.extraBold,fontSize:20,lineHeight:29,color:colors.ink},pageSubtitle:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#687D9F'},
 detailLayout:{gap:16},detailLayoutWide:{flexDirection:'row',alignItems:'flex-start'},detailMain:{gap:14,minWidth:0},detailMainWide:{flex:1.42},transferSide:{minWidth:0},transferSideWide:{flex:1},card:{padding:16,gap:14,borderWidth:1,borderColor:'#DFE8F9',borderRadius:15,backgroundColor:'#FFFFFFE8',boxShadow:'0 3px 12px #315C9B0B'},summary:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},cardTitle:{fontFamily:fonts.bold,fontSize:15,lineHeight:23,color:'#213A5A'},
 label:{fontFamily:fonts.medium,fontSize:10,lineHeight:18,color:'#687E9F'},value:{fontFamily:fonts.semibold,fontSize:12,lineHeight:21,color:'#354B69'},info:{gap:5,minWidth:0},meta:{fontFamily:fonts.regular,fontSize:9,lineHeight:17,color:'#7C8DA7'},muted:{fontFamily:fonts.regular,fontSize:11,lineHeight:20,color:'#7588A6'},actions:{flexDirection:'row',alignItems:'center',justifyContent:'flex-end',flexWrap:'wrap',gap:8},reason:{minHeight:100,padding:12,borderWidth:1,borderColor:'#D8E2F1',borderRadius:8,fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#354B69',textAlignVertical:'top'},paymentGrid:{flexDirection:'row',flexWrap:'wrap',gap:16,alignItems:'flex-start'},paymentCard:{flex:1,flexBasis:300,minWidth:0,maxWidth:'100%',gap:16},proofCard:{flex:1.3,flexBasis:360,minWidth:0,maxWidth:'100%',gap:16},
 uploadActions:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:10},field:{gap:6},inputFrame:{height:40,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:9,borderWidth:1,borderColor:'#D3DFF3',borderRadius:8,backgroundColor:'#FFFFFF99'},input:{height:38,flex:1,minWidth:0,fontFamily:fonts.regular,fontSize:11,color:'#354B69',outlineWidth:0},completeFooter:{paddingTop:2,alignItems:'flex-end'},loading:{padding:32,gap:12,alignItems:'center'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},errorBox:{padding:14,borderRadius:8,backgroundColor:'#FFF1F3',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},notice:{padding:14,borderRadius:8,backgroundColor:'#EEF8F2',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#178257'},
});
