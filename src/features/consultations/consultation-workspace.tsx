import {router} from 'expo-router';
import {useRef,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Search from 'lucide-react-native/icons/search';
import Phone from 'lucide-react-native/icons/phone';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailPanel} from '../../components/dashboard/detail-panel';
import type {Section} from '../../constants/dashboard';
import {colors,fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {useAdminConsultations} from '../../hooks/use-admin-consultations';
import {claimConsultation,consultationAreas,consultationStatuses,updateConsultation,type Consultation,type ConsultationQuery} from '../../services/admin-consultations';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';

const initialQuery:ConsultationQuery={page:1,pageSize:20,search:'',status:''};
const time=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
function Status({row}:{row:Consultation}){
 return <View style={[s.badge,row.status==='New'?s.badgeNew:row.status==='InProgress'?s.badgeProgress:s.badgeDone]}><Text style={[s.badgeText,{color:row.status==='New'?'#8D5A13':row.status==='InProgress'?'#0866FF':'#178257'}]}>{consultationStatuses[row.status]}</Text></View>;
}
function ConsultationDetail({row,userId,busy,onSave,onClaim}:{row:Consultation;userId:string;busy:boolean;onSave:(note:string,complete:boolean)=>void;onClaim:()=>void}){
 const [note,setNote]=useState(row.note);
 const compact=useWindowDimensions().width<680;
 const editable=row.status==='InProgress'&&row.handledByAdminId===userId;
 return <View style={s.detail}>
  <View style={s.detailStatus}><Text style={s.detailLabel}>Trạng thái tư vấn</Text><Status row={row}/></View>
  <View style={[s.detailInfo,compact&&s.detailInfoCompact]}>
   <View style={s.detailColumn}><Text style={s.detailLabel}>Người đăng ký</Text><Text selectable style={s.detailValue}>{row.fullName}</Text><Text selectable style={s.phoneLarge}>{row.phoneNumber}</Text></View>
   <View style={s.detailColumn}><Text style={s.detailLabel}>Nhu cầu tư vấn</Text><Text style={s.detailValue}>{consultationAreas[row.areaCode]}</Text><Text style={s.body}>{row.vehicleType==='bike'?'Xe máy':'Ô tô'}</Text><Text style={s.meta}>Đăng ký lúc {time(row.createdAt)}</Text></View>
   <View style={s.detailColumn}><Text style={s.detailLabel}>Nhân viên phụ trách</Text><Text style={s.detailValue}>{row.handledByName||'Chưa có người nhận'}</Text>{row.consultedAt&&<Text style={s.meta}>Hoàn tất lúc {time(row.consultedAt)}</Text>}</View>
  </View>
  <View style={s.noteSection}>
   <Text style={s.detailLabel}>Ghi chú cuộc gọi</Text>
   <TextInput accessibilityLabel="Ghi chú cuộc gọi" multiline maxLength={2000} editable={editable&&!busy} value={note} onChangeText={setNote} placeholder={editable?'Nhập nội dung đã trao đổi hoặc kết quả liên hệ…':'Chưa có ghi chú.'} placeholderTextColor="#95A2B6" style={[s.notes,!editable&&s.notesReadonly]}/>
  </View>
  <View style={s.detailFooter}>
   <Text style={s.meta}>{editable?`${note.length}/2.000 ký tự`:row.status==='Completed'?'Yêu cầu đã hoàn tất tư vấn.':row.status==='New'?'Nhận tư vấn để cập nhật kết quả cuộc gọi.':'Nhân viên phụ trách đang xử lý yêu cầu này.'}</Text>
   <View style={s.actions}>
    {row.status==='New'&&<TableButton primary label="Nhận tư vấn" onPress={onClaim} disabled={busy}/>}
    {editable&&<><TableButton label="Lưu ghi chú" onPress={()=>onSave(note,false)} disabled={busy}/><TableButton primary label="Đã tư vấn" onPress={()=>onSave(note,true)} disabled={busy}/></>}
   </View>
  </View>
 </View>;
}

export function ConsultationWorkspace(){
 const {session}=useAuth(),user=session?.user;
 const {width}=useWindowDimensions(),desktop=width>=1024,mobile=width<760;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false);
 const [query,setQuery]=useState(initialQuery),[selected,setSelected]=useState<Consultation|null>(null);
 const [busy,setBusy]=useState(false),[actionError,setActionError]=useState(''),[notice,setNotice]=useState('');
 const mutation=useRef(false);
 const allowed=!!user&&(user.isSuperAdmin||user.permissions.includes('consultations.manage'));
 const {data,loading,error,reload}=useAdminConsultations(query,allowed);
 const listed=selected?data?.items.find(x=>x.id===selected.id):null;
 const current=selected&&listed?(Date.parse(selected.updatedAt)>Date.parse(listed.updatedAt)?selected:listed):selected;
 function navigate(section:Section){
  setDrawer(false); if(section==='consultation')return;
  if(section==='drivers'||section==='driver-registration'||section==='trips'){router.push(section==='drivers'?'/drivers':section==='trips'?'/trips':'/driver-registration');return;}
  router.push({pathname:'/dashboard',params:{section}});
 }
 function filter(patch:Partial<ConsultationQuery>){setSelected(null);setActionError('');setNotice('');setQuery(previous=>({...previous,...patch,page:patch.page??1}));}
 async function mutate(row:Consultation,kind:'claim'|'save'|'complete',note=''){
  if(mutation.current)return; mutation.current=true;setBusy(true);setActionError('');setNotice('');
  try{
   const updated=kind==='claim'?await claimConsultation(row.id):await updateConsultation(row.id,note,kind==='complete');
   setSelected(updated);setNotice(kind==='claim'?'Bạn đã nhận yêu cầu. Hãy gọi điện tư vấn cho người đăng ký.':kind==='complete'?'Đã đánh dấu hoàn tất tư vấn.':'Đã lưu ghi chú.');reload();
  }catch(failure){setActionError(failure instanceof Error?failure.message:'Không thể cập nhật yêu cầu.');reload();}
  finally{mutation.current=false;setBusy(false);}
 }
 if(!user)return null;
 const pages=Math.max(1,Math.ceil((data?.totalCount??0)/query.pageSize));
 function open(row:Consultation){setSelected(row);setActionError('');setNotice('');}
 function closeDetail(){if(!mutation.current){setSelected(null);setActionError('');setNotice('');}}
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="consultation" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,mobile&&s.contentMobile]}>
    <View style={s.heading}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>Tư vấn tài xế</Text><Text style={s.description}>Tiếp nhận đăng ký từ website và gọi điện tư vấn cho người quan tâm.</Text></View>{allowed&&<View style={[s.toolbar,mobile&&s.toolbarMobile]}><View style={s.search}><Search size={16} color="#8B9AB0" aria-hidden/><TextInput accessibilityLabel="Tìm người đăng ký tư vấn" maxLength={100} placeholder="Tìm họ tên, số điện thoại…" placeholderTextColor="#95A2B6" value={query.search} onChangeText={search=>filter({search})} style={s.searchInput}/></View><TableSelect compact label="Trạng thái tư vấn" value={query.status} onChange={status=>filter({status})} options={[{value:'',label:'Tất cả trạng thái'},...Object.entries(consultationStatuses).map(([value,label])=>({value,label}))]}/></View>}</View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Tài khoản chưa được cấp quyền quản lý tư vấn.</Text>:<>
     <View style={s.summary}>{([{key:'New',label:'Chưa tư vấn',count:data?.newCount,accent:'#B7791F',tint:'#FFFBF4'},{key:'InProgress',label:'Đang tư vấn',count:data?.inProgressCount,accent:'#0866FF',tint:'#F5F9FF'},{key:'Completed',label:'Đã tư vấn',count:data?.completedCount,accent:'#178257',tint:'#F3FBF7'}]).map(item=><Pressable accessibilityRole="button" accessibilityLabel={`Lọc ${item.label.toLowerCase()}`} accessibilityState={{selected:query.status===item.key}} key={item.key} onPress={()=>filter({status:query.status===item.key?'':item.key})} style={({hovered,pressed})=>[s.summaryCard,hovered&&s.summaryHovered,query.status===item.key&&{borderColor:item.accent,backgroundColor:item.tint},pressed&&{opacity:.8}]}><View style={s.summaryLabelRow}><View style={[s.summaryDot,{backgroundColor:item.accent}]}/><Text style={s.summaryLabel}>{item.label}</Text></View><Text style={[s.summaryCount,{color:item.accent}]}>{item.count??'—'}</Text></Pressable>)}</View>
     {!current&&!!(error||actionError)&&<View style={s.failure}><Text accessibilityRole="alert" style={s.error}>{actionError||error}</Text><TableButton label="Tải lại danh sách" onPress={reload}/></View>}
     {!current&&!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
     <View style={s.tableCard}><View style={s.tableHeading}><Text accessibilityRole="header" aria-level={2} style={s.tableTitle}>Danh sách đăng ký tư vấn</Text><Text style={s.meta}>Tự cập nhật mỗi 20 giây</Text></View>
      {loading?<View style={s.empty}><ActivityIndicator color="#0866FF"/><Text style={s.description}>Đang tải yêu cầu tư vấn…</Text></View>:!data?.items.length?<View style={s.empty}><Phone size={28} color="#A4B2C8"/><Text style={s.emptyTitle}>{error?'Chưa tải được yêu cầu':'Chưa có yêu cầu tư vấn'}</Text><Text style={s.description}>{query.search||query.status?'Thử thay đổi từ khóa hoặc trạng thái.':'Các đăng ký từ website sẽ xuất hiện tại đây.'}</Text></View>:mobile?<View>{data.items.map(row=><View key={row.id} style={s.mobileRow}><View style={s.detailTop}><View style={s.infoBlock}><Text style={s.name}>{row.fullName}</Text><Text selectable style={s.phone}>{row.phoneNumber}</Text></View><Status row={row}/></View><Text style={s.body}>{consultationAreas[row.areaCode]} · {row.vehicleType==='bike'?'Xe máy':'Ô tô'}</Text><Text style={s.meta}>{time(row.createdAt)} · {row.handledByName||'Chưa có người nhận'}</Text><View style={s.actions}><TableButton label="Chi tiết" onPress={()=>open(row)} disabled={busy}/>{row.status==='New'&&<TableButton primary label="Nhận tư vấn" onPress={()=>void mutate(row,'claim')} disabled={busy}/>}</View></View>)}</View>:<ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={s.tableScrollContent}><View style={s.table}>
       <View style={s.tableHeader}>{['Người đăng ký','Khu vực / Phương tiện','Trạng thái','Người phụ trách','Ngày đăng ký','Thao tác'].map((label,index)=><Text key={label} style={[s.column,s.tableHeaderText,index===0?s.firstColumn:index===5?s.actionColumn:null]}>{label}</Text>)}</View>
       {data.items.map(row=><View key={row.id} style={[s.tableRow,selected?.id===row.id&&s.selectedRow]}><View style={[s.column,s.firstColumn]}><Text style={s.name}>{row.fullName}</Text><Text selectable style={s.phone}>{row.phoneNumber}</Text></View><View style={s.column}><Text style={s.body}>{consultationAreas[row.areaCode]}</Text><Text style={s.meta}>{row.vehicleType==='bike'?'Xe máy':'Ô tô'}</Text></View><View style={s.column}><Status row={row}/></View><View style={s.column}><Text style={s.body}>{row.handledByName||'Chưa có người nhận'}</Text></View><View style={s.column}><Text style={s.meta}>{time(row.createdAt)}</Text></View><View style={[s.column,s.actionColumn,s.actions]}><TableButton label="Chi tiết" onPress={()=>open(row)} disabled={busy}/>{row.status==='New'&&<TableButton primary label="Nhận tư vấn" onPress={()=>void mutate(row,'claim')} disabled={busy}/>}</View></View>)}
      </View></ScrollView>}
      <View style={s.tableFooter}><Text accessibilityLiveRegion="polite" style={s.meta}>Hiển thị {data?.items.length??0} / {data?.totalCount??0} yêu cầu</Text><TableSelect compact label="Số yêu cầu mỗi trang" value={String(query.pageSize)} onChange={value=>filter({pageSize:Number(value)})} options={[{value:'20',label:'20 yêu cầu'},{value:'50',label:'50 yêu cầu'}]}/></View>
     </View>
     {data&&<View style={s.pagination}><Text style={s.meta}>Trang {query.page} / {pages}</Text><View style={s.actions}><TableButton label="Trang trước" disabled={query.page<=1||loading||busy} onPress={()=>filter({page:query.page-1})}/><TableButton label="Trang sau" disabled={query.page>=pages||loading||busy} onPress={()=>filter({page:query.page+1})}/></View></View>}
    </>}
   </ScrollView>
  </View></View>
  {current&&<DetailPanel title="Thông tin tư vấn" subtitle={current.fullName} maxWidth={880} onClose={closeDetail}><View style={s.popupContent}>
   {!!(actionError||error)&&<Text accessibilityRole="alert" style={s.error}>{actionError||error}</Text>}
   {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
   <ConsultationDetail key={current.id+':'+current.updatedAt} row={current} userId={user.id} busy={busy} onSave={(note,complete)=>void mutate(current,complete?'complete':'save',note)} onClaim={()=>void mutate(current,'claim')}/>
  </View></DetailPanel>}
  {!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="consultation" onNavigate={navigate} width={250}/>}</SafeAreaView>;
}

const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#F7F8FA'},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:24,gap:18,width:'100%',maxWidth:1800,alignSelf:'center',paddingBottom:36},contentMobile:{padding:12},
 heading:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:16},headingCopy:{flex:1,minWidth:240,gap:6},title:{fontFamily:fonts.bold,fontSize:23,lineHeight:32,color:colors.ink},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:colors.muted},toolbar:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},toolbarMobile:{width:'100%'},search:{flexDirection:'row',alignItems:'center',gap:8,height:38,width:250,maxWidth:'100%',paddingHorizontal:11,borderRadius:7,borderWidth:1,borderColor:'#DFE5F1',backgroundColor:'#FFFFFF'},searchInput:{flex:1,minWidth:0,fontFamily:fonts.regular,fontSize:11,color:'#243358',height:36,outlineWidth:0},
 summary:{flexDirection:'row',flexWrap:'wrap',gap:12},summaryCard:{flex:1,flexBasis:150,gap:8,padding:18,borderRadius:10,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E4E7EC'},summaryHovered:{borderColor:'#C8CFD8'},summaryLabelRow:{flexDirection:'row',alignItems:'center',gap:7},summaryDot:{width:7,height:7,borderRadius:4},summaryLabel:{fontFamily:fonts.medium,fontSize:11,color:'#6B7E98'},summaryCount:{fontFamily:fonts.bold,fontSize:24,color:'#193252'},
 popupContent:{gap:14},detail:{gap:20},detailStatus:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},detailLabel:{fontFamily:fonts.medium,fontSize:11,lineHeight:18,color:'#7A8CA5'},detailValue:{fontFamily:fonts.semibold,fontSize:12,lineHeight:21,color:'#213A5A'},detailColumn:{flex:1,minWidth:0,gap:6},detailInfoCompact:{flexDirection:'column',gap:20},noteSection:{gap:8},detailTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10},detailInfo:{flexDirection:'row',gap:24,padding:16,backgroundColor:'#F8FAFC',borderRadius:10,borderWidth:1,borderColor:'#E9EDF3'},infoBlock:{gap:5,minWidth:130,flexShrink:1},label:{fontFamily:fonts.medium,fontSize:10,color:'#7A8CA5'},body:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#354B69'},name:{fontFamily:fonts.semibold,fontSize:12,lineHeight:20,color:'#213A5A'},phone:{fontFamily:fonts.medium,fontSize:11,lineHeight:20,color:'#0866FF'},phoneLarge:{fontFamily:fonts.semibold,fontSize:17,color:'#0866FF'},meta:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#8190A8'},notes:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#243358',minHeight:120,borderRadius:8,borderWidth:1,borderColor:'#D8E2F1',padding:12,textAlignVertical:'top'},notesReadonly:{backgroundColor:'#F8FAFD'},detailFooter:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12,paddingTop:16,borderTopWidth:1,borderTopColor:'#EDF0F4'},actions:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},
 badge:{alignSelf:'flex-start',paddingHorizontal:9,paddingVertical:5,borderRadius:6},badgeNew:{backgroundColor:'#FFF5E5'},badgeProgress:{backgroundColor:'#EDF4FF'},badgeDone:{backgroundColor:'#E9F8F1'},badgeText:{fontFamily:fonts.medium,fontSize:10,lineHeight:16},failure:{padding:14,borderRadius:10,backgroundColor:'#FFF1F3',gap:10,alignItems:'flex-start'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},notice:{fontFamily:fonts.medium,fontSize:12,lineHeight:21,color:'#178257',padding:12,backgroundColor:'#E9F8F1',borderRadius:8},
 tableCard:{backgroundColor:'#FFFFFF',borderRadius:10,borderWidth:1,borderColor:'#E4E7EC',overflow:'hidden'},tableHeading:{padding:18,flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8},tableTitle:{fontFamily:fonts.bold,fontSize:14,color:colors.ink},tableScrollContent:{flexGrow:1},table:{minWidth:1100,flex:1},tableHeader:{flexDirection:'row',alignItems:'center',backgroundColor:'#E8F1FF',paddingVertical:12,paddingHorizontal:18},tableHeaderText:{fontFamily:fonts.semibold,fontSize:10,color:'#354B69'},column:{flexGrow:1,flexBasis:155,minWidth:155,paddingRight:12},firstColumn:{flexBasis:205,minWidth:205},actionColumn:{flexGrow:0,flexBasis:230,minWidth:230,paddingRight:0},tableRow:{flexDirection:'row',alignItems:'center',paddingHorizontal:18,paddingVertical:16,borderBottomWidth:1,borderBottomColor:'#EEF2F8'},selectedRow:{backgroundColor:'#F7F8FA'},tableFooter:{padding:16,flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},empty:{paddingVertical:44,paddingHorizontal:20,alignItems:'center',gap:10},emptyTitle:{fontFamily:fonts.semibold,fontSize:14,color:'#354B69'},mobileRow:{padding:16,gap:10,borderBottomWidth:1,borderBottomColor:'#EEF2F8'},pagination:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12},
});
