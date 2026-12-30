import {router} from 'expo-router';
import {useRef,useState} from 'react';
import {ActivityIndicator,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Search from 'lucide-react-native/icons/search';
import Wallet from 'lucide-react-native/icons/wallet';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailPanel} from '../../components/dashboard/detail-panel';
import type {Section} from '../../constants/dashboard';
import {colors,fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {useAdminWithdrawals} from '../../hooks/use-admin-withdrawals';
import {acceptWithdrawal,rejectWithdrawal,withdrawalMoney,withdrawalStatuses,type AdminWithdrawal,type WithdrawalQuery} from '../../services/admin-withdrawals';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';
import {WithdrawalBadge} from './withdrawal-ui';

const initialQuery:WithdrawalQuery={page:1,pageSize:20,search:'',status:''};
const time=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});

export function WithdrawalsWorkspace(){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,mobile=width<760;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false);
 const [query,setQuery]=useState(initialQuery);
 const [rejection,setRejection]=useState<AdminWithdrawal|null>(null),[reason,setReason]=useState(''),[busy,setBusy]=useState(''),[actionError,setActionError]=useState(''),[notice,setNotice]=useState('');
 const mutation=useRef(false);
 const {data,loading,error,reload,updateRequest}=useAdminWithdrawals(query,allowed);
 function closeRejection(){if(mutation.current)return;setRejection(null);setReason('');setActionError('');}
 async function process(row:AdminWithdrawal,reject=false){
  if(mutation.current||!allowed||reject&&!reason.trim())return;
  mutation.current=true;setBusy(row.id);setActionError('');setNotice('');
  try{
   const next=await (reject?rejectWithdrawal(row.id,reason.trim()):acceptWithdrawal(row.id));
   updateRequest(next.request);setRejection(null);setReason('');
   setNotice(reject?'Đã từ chối yêu cầu và hoàn tiền đang giữ về ví tài xế.':'');
  }catch(failure){setActionError(failure instanceof Error?failure.message:'Không thể xử lý yêu cầu. Vui lòng thử lại.');reload();}
  finally{mutation.current=false;setBusy('');}
 }
 function actions(row:AdminWithdrawal){return <View style={s.rowActions}>{row.status==='Pending'?<><TableButton primary label={busy===row.id?'Đang xử lý…':'Chấp nhận'} disabled={!!busy} onPress={()=>void process(row)}/><TableButton label="Từ chối" disabled={!!busy} onPress={()=>{setRejection(row);setReason('');setActionError('');setNotice('');}}/></>:<TableButton label="Chi tiết" disabled={!!busy} onPress={()=>router.push({pathname:'/withdrawals/[id]',params:{id:row.id}})}/>}</View>;}
 function navigate(section:Section){
  setDrawer(false);if(section==='withdrawals')return;
  if(section==='trips'||section==='drivers'||section==='driver-registration'||section==='consultation'||section==='platform-fee'){router.push(section==='trips'?'/trips':section==='drivers'?'/drivers':section==='consultation'?'/consultation':section==='platform-fee'?'/platform-fee':'/driver-registration');return;}
  router.push({pathname:'/dashboard',params:{section}});
 }
 function filter(patch:Partial<WithdrawalQuery>){setQuery(previous=>({...previous,...patch,page:patch.page??1}));}
 if(!user)return null;
 const pages=Math.max(1,Math.ceil((data?.totalCount??0)/query.pageSize));
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="withdrawals" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,mobile&&s.compact]}>
    <View style={s.heading}><View style={s.headingText}><Text accessibilityRole="header" aria-level={1} style={s.title}>Yêu cầu rút tiền</Text><Text style={s.description}>Theo dõi yêu cầu rút tiền do tài xế gửi.</Text></View>{allowed&&<View style={s.toolbar}><View style={s.search}><Search size={16} color="#8B9AB0" aria-hidden/><TextInput accessibilityLabel="Tìm yêu cầu rút tiền của tài xế" maxLength={100} value={query.search} onChangeText={search=>filter({search})} placeholder="Tìm tài xế, số điện thoại, mã yêu cầu…" placeholderTextColor="#98A4B5" style={s.searchInput}/></View><TableSelect compact label="Trạng thái rút tiền" value={query.status} onChange={status=>filter({status})} options={[{value:'',label:'Tất cả trạng thái'},...Object.entries(withdrawalStatuses).map(([value,label])=>({value,label}))]}/></View>}</View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Tài khoản chưa được cấp quyền xem yêu cầu rút tiền.</Text>:<>
     {!!actionError&&!rejection&&<Text accessibilityRole="alert" style={s.actionError}>{actionError}</Text>}
     {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
     {!!error&&<View style={s.failure}><Text accessibilityRole="alert" style={s.error}>{error}</Text><TableButton label="Thử lại" onPress={reload}/></View>}
     <View style={s.card}><View style={s.tableHeading}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Danh sách yêu cầu của tài xế</Text><Text style={s.meta}>Tự cập nhật mỗi 20 giây</Text></View>
      {loading?<View style={s.empty}><ActivityIndicator color="#0866FF"/><Text style={s.description}>Đang tải yêu cầu rút tiền…</Text></View>:!data?.items.length?<View style={s.empty}><Wallet size={28} color="#A4B2C8"/><Text style={s.emptyTitle}>{error?'Chưa tải được yêu cầu':'Chưa có yêu cầu rút tiền'}</Text><Text style={s.description}>{query.search||query.status?'Thử thay đổi từ khóa hoặc trạng thái.':'Các yêu cầu tài xế gửi sẽ xuất hiện tại đây.'}</Text></View>:mobile?<View>{data.items.map(row=><View key={row.id} style={s.mobileRow}><View style={s.rowTop}><View style={s.driver}><Text style={s.name}>{row.driverName}</Text><Text selectable style={s.phone}>{row.phoneNumber||'Chưa có số điện thoại'}</Text></View><WithdrawalBadge status={row.status}/></View><View style={s.rowTop}><Text style={s.amount}>{withdrawalMoney(row.amount)}</Text><Text style={s.meta}>{time(row.createdAt)}</Text></View>{actions(row)}</View>)}</View>:<ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={s.tableScroll}><View style={s.table}>
       <View style={s.tableHeader}><Text style={[s.headerText,s.driverColumn]}>Tài xế</Text><Text style={[s.headerText,s.column]}>Số tiền yêu cầu</Text><Text style={[s.headerText,s.column]}>Trạng thái</Text><Text style={[s.headerText,s.dateColumn]}>Ngày yêu cầu</Text><Text style={[s.headerText,s.actionColumn]}>Thao tác</Text></View>
       {data.items.map(row=><View key={row.id} style={s.tableRow}><View style={[s.driver,s.driverColumn]}><Text style={s.name}>{row.driverName}</Text><Text selectable style={s.phone}>{row.phoneNumber||'Chưa có số điện thoại'}</Text></View><Text style={[s.amount,s.column]}>{withdrawalMoney(row.amount)}</Text><View style={s.column}><WithdrawalBadge status={row.status}/></View><Text style={[s.body,s.dateColumn]}>{time(row.createdAt)}</Text><View style={s.actionColumn}>{actions(row)}</View></View>)}
      </View></ScrollView>}
      <View style={s.footer}><Text accessibilityLiveRegion="polite" style={s.meta}>Hiển thị {data?.items.length??0} / {data?.totalCount??0} yêu cầu</Text><TableSelect compact label="Số yêu cầu rút tiền mỗi trang" value={String(query.pageSize)} onChange={value=>filter({pageSize:Number(value)})} options={[{value:'20',label:'20 yêu cầu'},{value:'50',label:'50 yêu cầu'}]}/></View>
     </View>
     {data&&<View style={s.footer}><Text style={s.meta}>Trang {query.page} / {pages}</Text><View style={s.rowActions}><TableButton label="Trang trước" disabled={query.page<=1||loading} onPress={()=>filter({page:query.page-1})}/><TableButton label="Trang sau" disabled={query.page>=pages||loading} onPress={()=>filter({page:query.page+1})}/></View></View>}
    </>}
   </ScrollView>
  </View></View>
  {!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="withdrawals" onNavigate={navigate} width={250}/>}
  <DetailPanel title={rejection?'Từ chối yêu cầu rút tiền':null} subtitle={rejection?`${rejection.driverName} · ${withdrawalMoney(rejection.amount)}`:''} onClose={closeRejection}>
   {rejection&&<View style={s.rejectionForm}>
    <Text style={s.label}>Lý do từ chối *</Text>
    <TextInput autoFocus accessibilityLabel="Lý do từ chối yêu cầu rút tiền" multiline maxLength={1000} editable={!busy} value={reason} onChangeText={setReason} placeholder="Nhập lý do để thông báo cho tài xế…" placeholderTextColor="#98A4B5" style={s.reason}/>
    <Text style={s.meta}>Khoản tiền đang giữ sẽ được hoàn về số dư khả dụng của tài xế.</Text>
    {!!actionError&&<Text accessibilityRole="alert" style={s.error}>{actionError}</Text>}
    <View style={s.modalFooter}><Text style={s.meta}>{reason.length}/1.000 ký tự</Text><View style={s.rowActions}><TableButton label="Hủy" disabled={!!busy} onPress={closeRejection}/><TableButton primary label={busy?'Đang xử lý…':'Xác nhận từ chối'} disabled={!!busy||!reason.trim()} onPress={()=>void process(rejection,true)}/></View></View>
   </View>}
  </DetailPanel>
 </SafeAreaView>;
}

const s=StyleSheet.create({
 rejectionForm:{gap:12},reason:{minHeight:130,padding:12,borderWidth:1,borderColor:'#D8E2F1',borderRadius:8,fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#354B69',textAlignVertical:'top'},modalFooter:{paddingTop:16,borderTopWidth:1,borderTopColor:'#EDF0F4',flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},actionError:{padding:14,borderRadius:8,backgroundColor:'#FFF1F3',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},notice:{padding:14,borderRadius:8,backgroundColor:'#EEF8F2',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#178257'},
 screen:{flex:1,backgroundColor:'#F7F8FA'},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:20,gap:16,width:'100%',maxWidth:1800,alignSelf:'center',paddingBottom:32},compact:{padding:12},heading:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:14},headingText:{flex:1,minWidth:220,gap:5},title:{fontFamily:fonts.bold,fontSize:22,lineHeight:31,color:colors.ink},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#7C8CA3'},toolbar:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8,maxWidth:'100%'},search:{width:290,maxWidth:'100%',height:38,paddingHorizontal:11,flexDirection:'row',alignItems:'center',gap:8,borderRadius:7,borderWidth:1,borderColor:'#DFE5F1',backgroundColor:'#FFFFFF'},searchInput:{flex:1,minWidth:0,height:36,fontFamily:fonts.regular,fontSize:11,color:'#354B69',outlineWidth:0},card:{borderRadius:10,borderWidth:1,borderColor:'#E4E7EC',backgroundColor:'#FFFFFF',overflow:'hidden'},tableHeading:{padding:16,flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8},cardTitle:{fontFamily:fonts.semibold,fontSize:14,color:'#213A5A'},tableScroll:{flexGrow:1},table:{flex:1,minWidth:980},tableHeader:{flexDirection:'row',paddingHorizontal:18,paddingVertical:12,alignItems:'center',backgroundColor:'#E8F1FF'},headerText:{fontFamily:fonts.semibold,fontSize:10,color:'#354B69'},tableRow:{flexDirection:'row',padding:18,alignItems:'center',borderBottomWidth:1,borderBottomColor:'#EDF0F4'},driverColumn:{flexGrow:2,flexBasis:210,minWidth:210,paddingRight:16},column:{flexGrow:1,flexBasis:160,minWidth:160,paddingRight:16},dateColumn:{flexGrow:1,flexBasis:170,minWidth:170,paddingRight:16},actionColumn:{width:200,alignItems:'flex-end'},driver:{gap:5,minWidth:0},name:{fontFamily:fonts.semibold,fontSize:12,lineHeight:21,color:'#213A5A'},phone:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#0866FF'},body:{fontFamily:fonts.regular,fontSize:11,lineHeight:20,color:'#354B69'},amount:{fontFamily:fonts.semibold,fontSize:12,lineHeight:21,color:'#213A5A'},meta:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#8795A8'},label:{fontFamily:fonts.medium,fontSize:11,lineHeight:19,color:'#657992'},badge:{alignSelf:'flex-start',borderRadius:6,paddingHorizontal:9,paddingVertical:5},badgeText:{fontFamily:fonts.medium,fontSize:10,lineHeight:16},footer:{padding:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},rowActions:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap',justifyContent:'flex-end'},rowTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},mobileRow:{padding:16,gap:12,borderBottomWidth:1,borderBottomColor:'#EDF0F4'},empty:{padding:36,alignItems:'center',gap:10},emptyTitle:{fontFamily:fonts.semibold,fontSize:14,color:'#354B69'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},failure:{padding:14,borderRadius:8,backgroundColor:'#FFF1F3',gap:12,alignItems:'flex-start'},detail:{gap:18},detailAmount:{fontFamily:fonts.bold,fontSize:25,lineHeight:36,color:'#0866FF'},detailGrid:{flexDirection:'row',flexWrap:'wrap',gap:20},detailColumn:{flex:1,flexBasis:230,minWidth:0},note:{padding:14,borderRadius:8,backgroundColor:'#F8FAFC',gap:8},
});
