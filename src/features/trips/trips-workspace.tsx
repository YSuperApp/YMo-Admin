import {router} from 'expo-router';
import {useRef,useState,type ComponentRef} from 'react';
import {ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import Search from 'lucide-react-native/icons/search';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailRow} from '../../components/dashboard/detail-panel';
import {Card,StatusBadge} from '../../components/dashboard/primitives';
import {TripsTable} from '../../components/dashboard/trips-table';
import type {Section,Trip} from '../../constants/dashboard';
import {colors,fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {useAdminTrips} from '../../hooks/use-admin-trips';
import {tripFromRow,tripStatuses,type AdminTripQuery} from '../../services/admin-trips';
import {formatMoney} from '../../utils/dashboard';
import {dateLabel} from '../drivers/driver-date-model';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';
import {TripDateRangePicker} from './trip-date-range-picker';
import {TripStatusFilter} from './trip-status-filter';

const initialQuery:AdminTripQuery={page:1,pageSize:20,search:'',status:'',fromDate:'',toDate:''};
export function TripsWorkspace(){
 const {session}=useAuth(),user=session?.user;
 const {width}=useWindowDimensions(),desktop=width>=1024;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false);
 const [query,setQuery]=useState<AdminTripQuery>(initialQuery),[selected,setSelected]=useState<Trip|null>(null);
 const [searchFocused,setSearchFocused]=useState(false);
 const scroll=useRef<ComponentRef<typeof ScrollView>>(null);
 const allowed=!!user?.isSuperAdmin;
 const {data,loading,error,reload}=useAdminTrips(query,allowed);
 function navigate(section:Section){setDrawer(false);if(section==='trips')return;if(section==='drivers'||section==='driver-registration'){router.push(section==='drivers'?'/drivers':'/driver-registration');return;}router.push({pathname:'/dashboard',params:{section}});}
 function filter(values:Partial<AdminTripQuery>){setSelected(null);setQuery(previous=>({...previous,...values,page:1}));}
 function page(value:number){setSelected(null);setQuery(previous=>({...previous,page:value}));}
 if(!user)return null;
 const pages=Math.max(1,Math.ceil((data?.totalCount??0)/query.pageSize));
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}>
  <View style={s.shell}>
   {desktop&&!collapsed&&<Sidebar active="trips" onNavigate={navigate} width={width>=1280?224:184}/>}
   <View style={s.workspace}>
    <AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
    <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,width<600&&s.compact]} keyboardShouldPersistTaps="handled">
     <View style={s.heading}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>Chuyến xe</Text><Text style={s.description}>{query.fromDate&&query.toDate?`${dateLabel(query.fromDate)} – ${dateLabel(query.toDate)} · Giờ Việt Nam`:'Tra cứu toàn bộ chuyến xe, bao gồm các chuyến từ những ngày trước.'}</Text></View><View style={[s.toolbar,width<600&&s.toolbarMobile]}>
      {allowed&&<><View style={[s.search,width>=600?{width:width>=1280?300:180}:s.searchMobile,searchFocused&&s.searchFocused]}><Search size={16} color="#8B9AB0" aria-hidden/><TextInput accessibilityLabel="Tìm chuyến xe, tài xế, khách hàng" value={query.search} onChangeText={value=>filter({search:value})} onFocus={()=>setSearchFocused(true)} onBlur={()=>setSearchFocused(false)} placeholder="Tìm mã chuyến, tài xế, khách hàng…" placeholderTextColor="#9BA7BA" style={s.searchInput}/></View><TripStatusFilter value={query.status} onChange={status=>filter({status})}/></>}
      <View style={s.toolbarActions}>{allowed&&<TripDateRangePicker value={{fromDate:query.fromDate,toDate:query.toDate}} onChange={range=>filter(range)}/>}</View>
     </View></View>
     {!allowed?<Text accessibilityRole="alert" style={s.error}>Tài khoản chưa được cấp quyền xem chuyến xe.</Text>:<>
      {!!error&&<View style={s.failure}><Text accessibilityRole="alert" style={s.error}>{error}</Text><TableButton label="Thử lại" onPress={reload}/></View>}
      {selected&&<Card title={'Chi tiết chuyến #'+selected.id} action={{label:'Đóng chi tiết',onPress:()=>setSelected(null)}}><StatusBadge status={selected.status}/><View style={s.details}><View style={s.detailColumn}><DetailRow label="Dịch vụ" value={selected.service}/><DetailRow label="Tài xế" value={selected.driver}/><DetailRow label="Khách hàng" value={selected.customer}/></View><View style={s.detailColumn}><DetailRow label="Điểm đón" value={selected.from}/><DetailRow label="Điểm đến" value={selected.to}/><DetailRow label="Cước phí" value={selected.fare===null?'Chưa có dữ liệu':formatMoney(selected.fare)}/><DetailRow label="Thời gian tạo" value={selected.time}/></View></View></Card>}
      <TripsTable full showFilters={false} footerRight={<TableSelect compact label="Số dòng mỗi trang" value={String(query.pageSize)} options={[{value:'20',label:'20 chuyến'},{value:'50',label:'50 chuyến'}]} onChange={value=>filter({pageSize:Number(value)})}/>} trips={(data?.items??[]).map(tripFromRow)} onSelect={trip=>{setSelected(trip);scroll.current?.scrollTo({y:0,animated:true});}} loading={loading} error={error?'Không thể hiển thị danh sách. Bấm Thử lại ở trên.':''} totalCount={data?.totalCount} controls={{query:query.search,status:tripStatuses[query.status]??'all',onQueryChange:value=>filter({search:value}),onStatusChange:value=>filter({status:Object.keys(tripStatuses).find(key=>tripStatuses[key]===value)??''})}}/>
      {data&&<View style={s.pagination}><Text accessibilityLiveRegion="polite" style={s.pageText}>Trang {query.page} / {pages} · {data.totalCount.toLocaleString('vi-VN')} chuyến xe</Text><View style={s.pageActions}><TableButton label="Trang trước" disabled={query.page<=1||loading} onPress={()=>page(query.page-1)}/><TableButton label="Trang sau" disabled={query.page>=pages||loading} onPress={()=>page(query.page+1)}/></View></View>}
     </>}
    </ScrollView>
   </View>
  </View>
  {!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="trips" onNavigate={navigate} width={250}/>}
 </SafeAreaView>;
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:24,gap:18,width:'100%',maxWidth:1800,alignSelf:'center',paddingBottom:32},compact:{padding:12},heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},headingCopy:{flex:1,flexBasis:260,minWidth:0,gap:6},toolbar:{flexDirection:'row',alignItems:'center',justifyContent:'flex-end',flexWrap:'wrap',maxWidth:'100%',gap:8,marginLeft:'auto'},toolbarMobile:{width:'100%'},toolbarActions:{flexDirection:'row',alignItems:'center',gap:8,marginLeft:'auto'},search:{height:38,paddingHorizontal:11,flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:'#DFE5F1',borderRadius:7,backgroundColor:'#FFFFFF'},searchMobile:{flex:1,minWidth:120},searchFocused:{borderColor:'#86B1FF',boxShadow:'0 0 0 2px #0866FF12'},searchInput:{flex:1,minWidth:0,height:36,fontFamily:fonts.regular,fontSize:11,color:'#3D5577',outlineWidth:0},title:{fontFamily:fonts.bold,fontSize:23,lineHeight:31,color:colors.ink},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:colors.muted},failure:{padding:14,gap:10,borderRadius:10,backgroundColor:'#FFF0F2',alignItems:'flex-start'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#BD3653'},pagination:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},pageText:{fontFamily:fonts.medium,fontSize:11,color:'#526B8B'},pageActions:{flexDirection:'row',gap:8},details:{flexDirection:'row',flexWrap:'wrap',gap:20},detailColumn:{flex:1,flexBasis:260,minWidth:0}});
