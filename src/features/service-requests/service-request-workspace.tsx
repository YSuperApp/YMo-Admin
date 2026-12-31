import {router} from 'expo-router';
import {useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailPanel} from '../../components/dashboard/detail-panel';
import type {Section} from '../../constants/dashboard';
import {useAuth} from '../../contexts/auth-context';
import {useServiceRequests} from '../../hooks/use-service-requests';
import {claimServiceRequest,getServiceRequest,requestStatuses,requestTopicLabels,resolveServiceRequest,type RequestType,type ServiceRequestDetail,type ServiceRequestQuery,type ServiceRequestRow} from '../../services/admin-service-requests';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';
import {RequestDetail,RequestStatusBadge,requestTime} from './request-detail';
import {requestStyles as s} from './request-styles';

const initialQuery:ServiceRequestQuery={page:1,pageSize:20,status:'',senderType:'',search:''};
function RequestList({rows,mobile,busy,onOpen,onAccept}:{rows:ServiceRequestRow[];mobile:boolean;busy:boolean;onOpen:(id:string)=>void;onAccept:(row:ServiceRequestRow)=>void}){
 const action=(row:ServiceRequestRow)=>row.status==='pending'?<TableButton primary label="Tiếp nhận" disabled={busy} onPress={()=>onAccept(row)}/>:<TableButton label="Xem chi tiết" disabled={busy} onPress={()=>onOpen(row.id)}/>;
 return <View style={s.table}>
  {!mobile&&<View style={s.tableHeader}>{['Yêu cầu / Thời gian','Người gửi','Chủ đề / Chuyến đi','Trạng thái','Người tiếp nhận','Thao tác'].map(label=><Text key={label} style={[s.cell,s.label,s.tableHeaderText]}>{label}</Text>)}</View>}
  {rows.map(row=>mobile?<View key={row.id} testID={`service-request-${row.id}`} style={s.card}>
   <View style={s.cardHeader}><Text style={s.code}>#{row.id.slice(0,8).toUpperCase()}</Text><RequestStatusBadge status={row.status}/></View>
   <Text style={s.text}>{row.senderName} · {row.senderType==='driver'?'Tài xế':'Người dùng'}</Text><Text style={s.text}>{requestTopicLabels[row.topic]??row.topic}</Text>
   <Text style={s.small}>{row.tripCode??'Không gắn chuyến đi'} · {requestTime(row.createdAt)}</Text>
   <View style={s.cardLine}><Text style={s.small}>{row.assignedAdminName??'Chưa tiếp nhận'}</Text>{action(row)}</View>
  </View>:<View key={row.id} testID={`service-request-${row.id}`} style={s.row}>
   <View style={s.cell}><Text style={s.code}>#{row.id.slice(0,8).toUpperCase()}</Text><Text style={s.small}>{requestTime(row.createdAt)}</Text></View>
   <View style={s.cell}><Text style={s.text}>{row.senderName}</Text><Text style={s.small}>{row.senderType==='driver'?'Tài xế':'Người dùng'}</Text></View>
   <View style={s.cell}><Text style={s.text}>{requestTopicLabels[row.topic]??row.topic}</Text><Text style={s.small}>{row.tripCode??'—'}</Text></View>
   <View style={s.cell}><RequestStatusBadge status={row.status}/></View><Text style={[s.cell,s.text]}>{row.assignedAdminName??'Chưa tiếp nhận'}</Text><View style={s.cell}>{action(row)}</View>
  </View>)}
 </View>;
}
export function ServiceRequestWorkspace({type}:{type:RequestType}){
 const {session}=useAuth(),user=session?.user,{width}=useWindowDimensions(),desktop=width>=1024,mobile=width<760;
 const active:Section=type==='complaint'?'complaints':'support',title=type==='complaint'?'Khiếu nại':'Hỗ trợ';
 const allowed=!!user&&(user.isSuperAdmin||user.permissions.includes(type==='complaint'?'complaints.manage':'support.manage'));
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[query,setQuery]=useState(initialQuery);
 const {data,loading,error,reload}=useServiceRequests(type,query,allowed);
 const [selected,setSelected]=useState<string|null>(null),[detail,setDetail]=useState<ServiceRequestDetail|null>(null),[detailLoading,setDetailLoading]=useState(false),[actionError,setActionError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const mutation=useRef(false),detailScope=useRef<AbortController|null>(null),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;detailScope.current?.abort();};},[]);
 function navigate(section:Section){setDrawer(false);if(section===active)return;const routes={support:'/support',complaints:'/complaints',drivers:'/drivers','driver-registration':'/driver-registration',trips:'/trips',consultation:'/consultation','platform-fee':'/platform-fee',withdrawals:'/withdrawals'} as const;if(section in routes){router.push(routes[section as keyof typeof routes]);return;}router.push({pathname:'/dashboard',params:{section}});}
 function filter(patch:Partial<ServiceRequestQuery>){setQuery(previous=>({...previous,...patch,page:patch.page??1}));}
 async function open(id:string){
  if(mutation.current)return;
  detailScope.current?.abort();const controller=new AbortController();detailScope.current=controller;
  setSelected(id);setDetail(null);setDetailLoading(true);setActionError('');setNotice('');
  try{const next=await getServiceRequest(type,id,controller.signal);if(!controller.signal.aborted)setDetail(next);}
  catch(failure){if(!controller.signal.aborted)setActionError(failure instanceof Error?failure.message:'Không tải được chi tiết.');}
  finally{if(!controller.signal.aborted)setDetailLoading(false);}
 }
 function close(){if(mutation.current)return;detailScope.current?.abort();setSelected(null);setDetail(null);setActionError('');setNotice('');}
 async function accept(row:ServiceRequestRow){
  if(mutation.current)return;mutation.current=true;detailScope.current?.abort();setBusy(true);setActionError('');setNotice('');
  try{const next=await claimServiceRequest(type,row.id,row.version);if(mounted.current){setSelected(next.request.id);setDetail(next);setDetailLoading(false);reload();}}
  catch(failure){if(mounted.current){setActionError(failure instanceof Error?failure.message:'Không tiếp nhận được yêu cầu.');reload();}}
  finally{mutation.current=false;if(mounted.current)setBusy(false);}
 }
 async function resolve(resolution:string){
  if(!detail||mutation.current)return;mutation.current=true;setBusy(true);setActionError('');setNotice('');
  try{
   const next=await resolveServiceRequest(type,detail.request.id,detail.request.version,resolution);
   if(mounted.current){setDetail(next);setNotice('Đã xác nhận xử lý yêu cầu.');reload();}
  }catch(failure){if(mounted.current){setActionError(failure instanceof Error?failure.message:'Không cập nhật được yêu cầu.');reload();}}
  finally{mutation.current=false;if(mounted.current)setBusy(false);}
 }
 if(!user)return null;
 const pages=Math.max(1,Math.ceil((data?.totalCount??0)/query.pageSize));
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active={active} onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,mobile&&s.mobileContent]}>
    <View style={s.heading}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>{title}</Text><Text style={s.description}>Tiếp nhận và xử lý {title.toLowerCase()} của người dùng và tài xế.</Text></View><TableButton label="Tải lại" onPress={reload} disabled={loading}/></View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Tài khoản chưa có quyền quản lý mục này.</Text>:<>
     <View style={s.summary}>{([{status:'pending',count:data?.pendingCount},{status:'processing',count:data?.processingCount},{status:'resolved',count:data?.resolvedCount},{status:'rejected',count:data?.rejectedCount}] as const).map(item=><Pressable key={item.status} accessibilityRole="button" accessibilityLabel={`Lọc ${requestStatuses[item.status].toLowerCase()}`} accessibilityState={{selected:query.status===item.status}} onPress={()=>filter({status:query.status===item.status?'':item.status})} style={[s.summaryCard,query.status===item.status&&s.selected]}><Text style={s.summaryLabel}>{requestStatuses[item.status]}</Text><Text style={s.summaryCount}>{item.count??'—'}</Text></Pressable>)}</View>
     <View style={s.filters}><TextInput accessibilityLabel="Tìm yêu cầu" maxLength={100} value={query.search} onChangeText={search=>filter({search})} placeholder="Tìm mã yêu cầu, chuyến đi, người gửi…" placeholderTextColor="#8594AA" style={s.search}/><TableSelect compact label="Người gửi" value={query.senderType} options={[{value:'',label:'Tất cả người gửi'},{value:'customer',label:'Người dùng'},{value:'driver',label:'Tài xế'}]} onChange={senderType=>filter({senderType})}/><TableSelect compact label="Trạng thái" value={query.status} options={[{value:'',label:'Tất cả trạng thái'},...Object.entries(requestStatuses).map(([value,label])=>({value,label}))]} onChange={status=>filter({status})}/></View>
     {!!(error||!selected&&actionError)&&<Text accessibilityRole="alert" style={s.error}>{error||actionError}</Text>}
     {loading?<View style={s.feedback}><ActivityIndicator color="#0866FF"/><Text style={s.small}>Đang tải yêu cầu…</Text></View>:data?.items.length?<RequestList rows={data.items} mobile={mobile} busy={busy} onOpen={id=>void open(id)} onAccept={row=>void accept(row)}/>:!error&&<View style={[s.table,s.feedback]}><Text style={s.text}>Chưa có yêu cầu phù hợp.</Text><Text style={s.small}>Yêu cầu {title.toLowerCase()} mới sẽ xuất hiện tại đây.</Text></View>}
     <View style={s.pager}><Text style={s.small}>{data?.totalCount??0} yêu cầu · Trang {query.page}/{pages}</Text><View style={s.buttons}><TableButton label="Trang trước" disabled={loading||query.page<=1} onPress={()=>filter({page:query.page-1})}/><TableButton label="Trang sau" disabled={loading||!data||query.page>=pages} onPress={()=>filter({page:query.page+1})}/></View></View>
    </>}
   </ScrollView>
  </View>
  <MobileSidebar active={active} onNavigate={navigate} width={260} open={drawer} onClose={()=>setDrawer(false)}/>
  <DetailPanel title={selected?`Chi tiết ${title.toLowerCase()}`:null} subtitle="Chăm sóc khách hàng · YMo Admin" maxWidth={820} onClose={close}>
   {detailLoading&&<ActivityIndicator color="#0866FF"/>}
   {!!actionError&&<View style={s.section}><Text accessibilityRole="alert" style={s.error}>{actionError}</Text><TableButton label="Tải lại chi tiết" disabled={busy} onPress={()=>{if(selected)void open(selected);}}/></View>}
   {!!notice&&<Text accessibilityRole="status" style={s.success}>{notice}</Text>}
   {detail&&<RequestDetail key={`${detail.request.id}:${detail.request.version}`} detail={detail} userId={user.id} busy={busy} onResolve={resolution=>void resolve(resolution)}/>}
  </DetailPanel>
 </View></SafeAreaView>;
}
