import {useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Modal,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import Search from 'lucide-react-native/icons/search';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import Plus from 'lucide-react-native/icons/plus';
import Download from 'lucide-react-native/icons/download';
import Eye from 'lucide-react-native/icons/eye';
import Pencil from 'lucide-react-native/icons/pencil';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import MapPin from 'lucide-react-native/icons/map-pin';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Bike from 'lucide-react-native/icons/bike';
import CarFront from 'lucide-react-native/icons/car-front';
import {fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {driverOperatingAreas,listDrivers,type DriverListItem,type DriverListPage,type DriverQuery} from '../../services/admin-drivers';
import {driverUi as ui} from './driver-controls';
import {driverAccountStatusOptions} from './driver-model';
import {DriverAccountBadge,DriverTableAvatar,TableButton,TableCheckbox,TableSelect,tableBlue} from './driver-table-controls';
import {driverJoinedDate,driverVehicleLabel,driverWorkbook,paginationItems} from './driver-table-model';

export function DriverManagement({onOpen,onCreate,revision}:{onOpen:(id:string,step?:number)=>void;onCreate?:()=>void;revision:number}){
 const {session}=useAuth(),{width,height}=useWindowDimensions();const user=session?.user;
 const canReview=!!user&&(user.isSuperAdmin||['drivers.review','drivers.documents.review','drivers.vehicles.review'].some(permission=>user.permissions.includes(permission)));
 const [search,setSearch]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState(''),[vehicleType,setVehicleType]=useState(''),[area,setArea]=useState(''),[areas,setAreas]=useState<string[]>([]);
 const [page,setPage]=useState(1),[pageSize,setPageSize]=useState(10),[retry,setRetry]=useState(0),[data,setData]=useState<DriverListPage|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [selected,setSelected]=useState<string[]>([]),[exporting,setExporting]=useState(false),[notice,setNotice]=useState(''),[menu,setMenu]=useState<{driver:DriverListItem;x:number;y:number}|null>(null);
 const exportScope=useRef<AbortController|null>(null),exportLock=useRef(false);
 useEffect(()=>()=>exportScope.current?.abort(),[]);
 useEffect(()=>{const timer=setTimeout(()=>{setQuery(search.trim());setPage(1);setSelected([]);},300);return()=>clearTimeout(timer);},[search]);
 useEffect(()=>{const scope=new AbortController();void driverOperatingAreas(scope.signal).then(value=>{if(!scope.signal.aborted)setAreas(value);}).catch(()=>{});return()=>scope.abort();},[revision]);
 useEffect(()=>{const scope=new AbortController();const timer=setTimeout(()=>{setLoading(true);setError('');void listDrivers({search:query,status,vehicleType,operatingArea:area,page,pageSize},scope.signal).then(value=>{
  if(scope.signal.aborted)return;const last=Math.max(1,Math.ceil(value.totalCount/pageSize));if(page>last){setPage(last);return;}setData(value);
 }).catch(failure=>{if(!scope.signal.aborted){setData(null);setError(failure instanceof Error?failure.message:'Chưa tải được danh sách tài xế.');}}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});},0);return()=>{clearTimeout(timer);scope.abort();};},[query,status,vehicleType,area,page,pageSize,retry,revision]);
 const rows=data?.items??[],selectedRows=rows.filter(driver=>selected.includes(driver.id)),totalPages=Math.max(1,Math.ceil((data?.totalCount??0)/pageSize));
 function filter(change:()=>void){exportScope.current?.abort();change();setPage(1);setSelected([]);setNotice('');}
 function reset(){filter(()=>{setSearch('');setQuery('');setStatus('');setVehicleType('');setArea('');});}
 function go(next:number){setPage(Math.max(1,Math.min(totalPages,next)));setSelected([]);setNotice('');}
 async function download(){
  if(exportLock.current||loading||!data)return;if(Platform.OS!=='web'){setNotice('Mở trang quản trị bằng trình duyệt để xuất Excel.');return;}
  if(!selectedRows.length&&data.totalCount>10000){setNotice('Lọc danh sách xuống tối đa 10.000 tài xế để xuất Excel.');return;}
  exportLock.current=true;const scope=new AbortController();exportScope.current=scope;setExporting(true);setNotice('Đang chuẩn bị tệp Excel…');
  try{
   let records=selectedRows;
   if(!records.length){records=[];const request:DriverQuery={search:query,status,vehicleType,operatingArea:area,page:1,pageSize:50};
    for(let next=1;next<=Math.ceil(data.totalCount/50);next++){if(scope.signal.aborted)return;const result=await listDrivers({...request,page:next},scope.signal);if(result.totalCount>10000)throw Error('Danh sách đã thay đổi. Hãy lọc xuống tối đa 10.000 tài xế.');records.push(...result.items);setNotice(`Đang xuất ${records.length.toLocaleString('vi-VN')} / ${result.totalCount.toLocaleString('vi-VN')} tài xế…`);if(!result.items.length)break;}
   }
   if(scope.signal.aborted)return;const unique=[...new Map(records.map(record=>[record.id,record])).values()];
   const file=driverWorkbook(unique),url=URL.createObjectURL(new Blob([file as BlobPart],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const link=document.createElement('a');link.href=url;link.download='YMo-danh-sach-tai-xe.xlsx';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice(`Đã xuất ${unique.length.toLocaleString('vi-VN')} tài xế.`);
  }catch(failure){if(!scope.signal.aborted)setNotice(failure instanceof Error?failure.message:'Chưa xuất được Excel.');}finally{exportLock.current=false;setExporting(false);}
 }
 async function copyEmail(driver:DriverListItem){setMenu(null);try{if(Platform.OS!=='web'||!navigator.clipboard)throw Error();await navigator.clipboard.writeText(driver.username);setNotice('Đã sao chép email tài xế.');}catch{setNotice('Chưa sao chép được. Bạn có thể chọn email trong hồ sơ tài xế.');}}
 return <ScrollView contentContainerStyle={[s.page,width<600&&s.mobilePage]} keyboardShouldPersistTaps="handled">
  <View style={s.toolbar}>
   <View style={s.search}><Search size={17} color="#7789AC"/><TextInput accessibilityLabel="Tìm tài xế" value={search} onChangeText={value=>filter(()=>setSearch(value.slice(0,150)))} placeholder="Tìm theo tên, email, biển số…" placeholderTextColor="#8995AF" autoCorrect={false} style={s.searchInput}/></View>
   <TableSelect label="Trạng thái" value={status} options={driverAccountStatusOptions} onChange={value=>filter(()=>setStatus(value))}/>
   <TableSelect label="Loại phương tiện" value={vehicleType} options={[{value:'',label:'Tất cả'},{value:'1',label:'YMo Bike'},{value:'2',label:'YMo Car'}]} onChange={value=>filter(()=>setVehicleType(value))}/>
   <TableSelect label="Khu vực hoạt động" value={area} options={[{value:'',label:'Tất cả'},...areas.map(value=>({value,label:value}))]} onChange={value=>filter(()=>setArea(value))}/>
   <View style={s.toolbarActions}><TableButton label="Đặt lại" icon={RotateCcw} onPress={reset}/>{onCreate&&<TableButton label="Thêm tài xế" icon={Plus} primary onPress={onCreate}/>}</View>
  </View>
  <View style={s.card}>
   <View style={s.cardHeading}><Text accessibilityRole="header" style={s.title}>Danh sách tài xế{data?` (${data.totalCount.toLocaleString('vi-VN')})`:''}</Text><View style={s.headingActions}>{selectedRows.length>0&&<Text style={s.selectedText}>Đã chọn {selectedRows.length}</Text>}<TableButton label={exporting?'Đang xuất…':selectedRows.length?`Xuất Excel (${selectedRows.length})`:'Xuất Excel'} icon={Download} onPress={()=>void download()} disabled={exporting||loading||!data?.totalCount}/></View></View>
   {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
   {!!error?<View style={s.empty}><Text accessibilityRole="alert" style={ui.error}>{error}</Text><TableButton label="Thử lại" icon={RotateCcw} onPress={()=>setRetry(value=>value+1)}/></View>:loading?<View style={s.empty}><ActivityIndicator color={tableBlue}/><Text style={ui.muted}>Đang tải danh sách tài xế…</Text></View>:<ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={s.tableScroll}>
    <View role={Platform.OS==='web'?'table':undefined} accessibilityLabel="Danh sách tài xế" style={s.table}>
     <View role={Platform.OS==='web'?'row':undefined} style={s.tableHead}>
      <View role={Platform.OS==='web'?'columnheader':undefined} style={s.checkCell}><TableCheckbox label="Chọn tất cả tài xế trên trang" checked={rows.length>0&&selectedRows.length===rows.length?true:selectedRows.length?'mixed':false} onChange={()=>setSelected(selectedRows.length===rows.length?[]:rows.map(driver=>driver.id))}/></View>
      {(['Tài xế','Phương tiện','Khu vực hoạt động','Trạng thái','Ngày tham gia','Thao tác'] as const).map((label,index)=><View key={label} role={Platform.OS==='web'?'columnheader':undefined} style={[s.cell,[s.driverCell,s.vehicleCell,s.areaCell,s.statusCell,s.dateCell,s.actionsCell][index]]}><Text style={s.columnTitle}>{label}</Text></View>)}
     </View>
     {!rows.length&&<View style={s.empty}><Text style={s.emptyTitle}>Không tìm thấy tài xế phù hợp</Text><Text style={ui.muted}>Thử thay đổi từ khóa hoặc đặt lại bộ lọc.</Text></View>}
     {rows.map(driver=><View key={driver.id} role={Platform.OS==='web'?'row':undefined} style={[s.tableRow,selected.includes(driver.id)&&{backgroundColor:'#F3F8FF'}]}>
      <View role={Platform.OS==='web'?'cell':undefined} style={s.checkCell}><TableCheckbox label={`Chọn ${driver.fullName||driver.username}`} checked={selected.includes(driver.id)} onChange={()=>setSelected(previous=>previous.includes(driver.id)?previous.filter(id=>id!==driver.id):[...previous,driver.id])}/></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.driverCell,s.person]}><DriverTableAvatar driver={driver}/><View style={s.personText}><Pressable accessibilityRole="button" accessibilityLabel={`Xem hồ sơ ${driver.fullName||driver.username}`} onPress={()=>onOpen(driver.id)}><Text numberOfLines={1} style={s.name}>{driver.fullName||'Chưa có họ tên'}</Text></Pressable><Text numberOfLines={1} style={s.secondary}>{driver.username}</Text></View></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.vehicleCell,s.vehicle]}>{driver.vehicleType===1?<Bike size={26} color={tableBlue}/>:<CarFront size={26} color="#233B63"/>}<View style={s.personText}><Text numberOfLines={1} style={s.vehicleName}>{driverVehicleLabel(driver)}</Text><Text numberOfLines={1} style={s.secondary}>{driver.licensePlate||'—'}</Text></View></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.areaCell,s.inline]}><MapPin size={15} color={tableBlue}/><Text numberOfLines={2} style={s.areaText}>{driver.operatingArea||'—'}</Text></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.statusCell]}><DriverAccountBadge status={driver.status}/></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.dateCell,s.inline]}><CalendarDays size={15} color="#667B9F"/><Text style={s.dateText}>{driverJoinedDate(driver.joinedAt)}</Text></View>
      <View role={Platform.OS==='web'?'cell':undefined} style={[s.cell,s.actionsCell,s.rowActions]}><TableButton label={`Xem hồ sơ ${driver.fullName||driver.username}`} icon={Eye} iconOnly onPress={()=>onOpen(driver.id)}/>{canReview&&<TableButton label={`Quản lý trạng thái ${driver.fullName||driver.username}`} icon={Pencil} iconOnly onPress={()=>onOpen(driver.id)}/>}<Pressable accessibilityRole="button" accessibilityLabel={`Thao tác khác cho ${driver.fullName||driver.username}`} accessibilityState={{expanded:menu?.driver.id===driver.id}} onPress={event=>setMenu({driver,x:event.nativeEvent.pageX,y:event.nativeEvent.pageY})} style={s.more}><Ellipsis size={18} color="#284A78"/></Pressable></View>
     </View>)}
    </View>
   </ScrollView>}
   <View style={s.footer}><View style={s.pageSize}><Text style={s.footerText}>Hiển thị</Text><TableSelect compact label="Số kết quả mỗi trang" value={String(pageSize)} options={[10,20,50].map(value=>({value:String(value),label:String(value)}))} onChange={value=>filter(()=>setPageSize(Number(value)))}/><Text style={s.footerText}>kết quả / trang</Text></View>
    <View style={s.pages}>{[{label:'Trang đầu',value:1,text:'«'},{label:'Trang trước',value:page-1,text:'‹'}].map(item=><Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} disabled={loading||page<=1} onPress={()=>go(item.value)} style={[s.pageButton,page<=1&&s.disabled]}><Text style={s.pageText}>{item.text}</Text></Pressable>)}
     {paginationItems(page,totalPages).map((item,index)=>typeof item==='number'?<Pressable key={item} accessibilityRole="button" accessibilityLabel={`Trang ${item}`} accessibilityState={{selected:page===item}} aria-current={page===item?'page':undefined} disabled={loading} onPress={()=>go(item)} style={[s.pageButton,page===item&&s.activePage]}><Text style={[s.pageText,page===item&&{color:'#FFFFFF'}]}>{item}</Text></Pressable>:<Text key={`gap-${index}`} style={s.gap}>{item}</Text>)}
     {[{label:'Trang sau',value:page+1,text:'›'},{label:'Trang cuối',value:totalPages,text:'»'}].map(item=><Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} disabled={loading||page>=totalPages} onPress={()=>go(item.value)} style={[s.pageButton,page>=totalPages&&s.disabled]}><Text style={s.pageText}>{item.text}</Text></Pressable>)}
    </View>
   </View>
  </View>
  <Modal visible={!!menu} transparent animationType="fade" onRequestClose={()=>setMenu(null)}><View style={s.overlay}><Pressable accessibilityRole="button" accessibilityLabel="Đóng menu thao tác" style={StyleSheet.absoluteFill} onPress={()=>setMenu(null)}/>{menu&&<View style={[s.menu,{left:Math.max(12,Math.min(menu.x-190,width-226)),top:Math.max(12,Math.min(menu.y+12,height-130))}]}><Pressable accessibilityRole="button" onPress={()=>{onOpen(menu.driver.id,2);setMenu(null);}} style={s.menuItem}><Text style={s.menuText}>Xem giấy tờ tài xế</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>void copyEmail(menu.driver)} style={s.menuItem}><Text style={s.menuText}>Sao chép email</Text></Pressable></View>}</View></Modal>
 </ScrollView>;
}
const s=StyleSheet.create({page:{padding:20,gap:14,backgroundColor:'#F4F7FF',flexGrow:1},mobilePage:{padding:10},toolbar:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E4EAF5',borderRadius:14,padding:16,flexDirection:'row',flexWrap:'wrap',alignItems:'flex-end',gap:12},search:{height:38,borderWidth:1,borderColor:'#DFE5F1',borderRadius:7,flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:9,flexGrow:1.6,flexBasis:240},searchInput:{flex:1,minWidth:0,fontFamily:fonts.regular,fontSize:12,color:'#26375D',height:36,padding:0},toolbarActions:{flexDirection:'row',gap:8,alignItems:'center',minHeight:38},card:{backgroundColor:'#FFFFFF',borderRadius:14,borderWidth:1,borderColor:'#E4EAF5',paddingHorizontal:16,overflow:'hidden'},cardHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:14,gap:12,flexWrap:'wrap'},title:{fontFamily:fonts.bold,fontSize:16,color:'#172850'},headingActions:{flexDirection:'row',alignItems:'center',gap:12},selectedText:{fontFamily:fonts.medium,fontSize:11,color:'#4973AD'},notice:{fontFamily:fonts.regular,fontSize:12,color:'#3267AF',backgroundColor:'#F0F6FF',padding:10,marginBottom:10,borderRadius:6},tableScroll:{flexGrow:1},table:{minWidth:1000,flexGrow:1},tableHead:{flexDirection:'row',alignItems:'center',minHeight:38,backgroundColor:'#E8F1FF',borderRadius:5},tableRow:{flexDirection:'row',alignItems:'center',minHeight:70,borderBottomWidth:1,borderBottomColor:'#EDF0F7'},checkCell:{width:36,alignItems:'center',justifyContent:'center'},cell:{paddingHorizontal:8,justifyContent:'center',minWidth:0},driverCell:{flex:2.15,minWidth:230},vehicleCell:{flex:1.5,minWidth:175},areaCell:{flex:1.2,minWidth:135},statusCell:{width:142},dateCell:{width:126},actionsCell:{width:120},columnTitle:{fontFamily:fonts.semibold,fontSize:11,color:'#23355B'},person:{flexDirection:'row',alignItems:'center',gap:10},personText:{flex:1,minWidth:0,gap:5},name:{fontFamily:fonts.bold,fontSize:12,color:'#233558'},secondary:{fontFamily:fonts.regular,fontSize:10,color:'#71809D'},vehicle:{flexDirection:'row',alignItems:'center',gap:10},vehicleName:{fontFamily:fonts.semibold,fontSize:11,color:'#283A60'},inline:{flexDirection:'row',alignItems:'center',justifyContent:'flex-start',gap:7},areaText:{fontFamily:fonts.medium,fontSize:11,lineHeight:17,color:'#354A6C',flexShrink:1},dateText:{fontFamily:fonts.regular,fontSize:11,color:'#3F5275',fontVariant:['tabular-nums']},rowActions:{flexDirection:'row',alignItems:'center',justifyContent:'flex-start',gap:5},more:{width:32,height:32,borderWidth:1,borderColor:'#DFE7F4',borderRadius:7,alignItems:'center',justifyContent:'center'},empty:{minHeight:230,padding:28,alignItems:'center',justifyContent:'center',gap:14},emptyTitle:{fontFamily:fonts.semibold,fontSize:13,color:'#425572'},footer:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:16,flexWrap:'wrap',paddingVertical:18},pageSize:{flexDirection:'row',alignItems:'center',gap:10},footerText:{fontFamily:fonts.regular,fontSize:11,color:'#41577B'},pages:{flexDirection:'row',alignItems:'center',gap:5,flexWrap:'wrap'},pageButton:{minWidth:30,minHeight:32,paddingHorizontal:8,borderWidth:1,borderColor:'#E1E8F4',borderRadius:6,alignItems:'center',justifyContent:'center',backgroundColor:'#FFFFFF'},pageText:{fontFamily:fonts.medium,fontSize:12,color:'#38527C'},activePage:{backgroundColor:tableBlue,borderColor:tableBlue},disabled:{opacity:.4},gap:{fontFamily:fonts.medium,fontSize:13,color:'#657A9E',paddingHorizontal:4},overlay:{flex:1,backgroundColor:'#14264A14'},menu:{position:'absolute',width:210,padding:5,borderRadius:9,borderWidth:1,borderColor:'#DCE5F3',backgroundColor:'#FFFFFF',boxShadow:'0 8px 24px #18375A22'},menuItem:{minHeight:42,justifyContent:'center',paddingHorizontal:12},menuText:{fontFamily:fonts.medium,fontSize:12,color:'#2D4568'}});
