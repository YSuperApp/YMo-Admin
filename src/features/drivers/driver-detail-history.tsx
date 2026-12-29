import {useEffect,useState} from 'react';
import {ActivityIndicator,Pressable,StyleSheet,Text,View} from 'react-native';
import {fonts} from '../../constants/theme';
import {getDriverActivity,getDriverTrips,type DetailPage,type DriverActivity,type DriverTrip} from '../../services/admin-driver-details';
import {TableButton,tableBlue} from './driver-table-controls';
import {activityLabels,activityStatus} from './driver-detail-model';
import {DriverTripList} from './driver-trip-list';
import {paginationItems} from './driver-table-model';

const dateTime=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
export function DriverDetailHistory({driverId,kind,revision}:{driverId:string;kind:'activity'|'trips'|'notes';revision:number}){
 const [page,setPage]=useState(1),[data,setData]=useState<DetailPage<DriverActivity|DriverTrip>|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 useEffect(()=>{const scope=new AbortController();const timer=setTimeout(()=>{setLoading(true);setError('');const request=kind==='trips'?getDriverTrips(driverId,page,scope.signal):getDriverActivity(driverId,page,kind==='notes',scope.signal);void request.then(result=>{if(!scope.signal.aborted)setData(result);}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được lịch sử.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});},0);return()=>{clearTimeout(timer);scope.abort();};},[driverId,kind,page,revision,retry]);
 if(loading)return <View style={s.empty}><ActivityIndicator color={tableBlue}/><Text style={s.secondary}>Đang tải…</Text></View>;
 if(error)return <View style={s.empty}><Text accessibilityRole="alert" style={s.error}>{error}</Text><TableButton label="Thử lại" onPress={()=>setRetry(value=>value+1)}/></View>;
 const pageSize=data?.pageSize??10,total=data?.totalCount??0,totalPages=Math.max(1,Math.ceil(total/pageSize));
 return <View style={s.list}>
  {!data?.items.length&&<View style={s.empty}><Text style={s.secondary}>{kind==='notes'?'Chưa có ghi chú nội bộ.':kind==='trips'?'Chưa có chuyến đi đã kết thúc.':'Chưa có hoạt động quản trị được ghi nhận.'}</Text></View>}
  {kind==='trips'&&!!data?.items.length?<DriverTripList trips={data.items as DriverTrip[]}/>:data?.items.map(item=>'action' in item?<View key={item.id} style={s.row}><View style={s.dot}/><View style={s.copy}><View style={s.heading}><Text style={s.title}>{activityLabels[item.action]||'Thao tác quản trị'}{activityStatus(item.action,item.status)?` · ${activityStatus(item.action,item.status)}`:''}</Text><Text style={s.time}>{dateTime(item.createdAt)}</Text></View>{!!item.description&&<Text selectable style={s.description}>{item.description}</Text>}<Text style={s.secondary}>{item.actor}</Text></View></View>:null)}
  {!!data&&(kind==='trips'||total>pageSize)&&<View style={s.pages}>
   <Text style={s.secondary}>{kind==='trips'?`${total===0?0:(page-1)*pageSize+1}–${Math.min(page*pageSize,total)} / ${total.toLocaleString('vi-VN')} chuyến · `:''}Trang {page} / {totalPages}</Text>
   <View style={s.buttons}>
    <TableButton label="Trước" disabled={page===1} onPress={()=>setPage(value=>Math.max(1,value-1))}/>
    {kind==='trips'&&paginationItems(page,totalPages).map((item,index)=>typeof item==='number'?<Pressable key={item} accessibilityRole="button" accessibilityLabel={`Trang ${item}`} accessibilityState={{selected:page===item}} aria-current={page===item?'page':undefined} onPress={()=>setPage(item)} style={[pagination.button,page===item&&pagination.active]}><Text style={[pagination.text,page===item&&pagination.activeText]}>{item}</Text></Pressable>:<Text key={`gap-${index}`} style={s.secondary}>{item}</Text>)}
    <TableButton label="Sau" disabled={page>=totalPages} onPress={()=>setPage(value=>Math.min(totalPages,value+1))}/>
   </View>
  </View>}
 </View>;
}
const pagination=StyleSheet.create({button:{minWidth:34,minHeight:36,paddingHorizontal:9,borderWidth:1,borderColor:'#DCE7F8',borderRadius:7,alignItems:'center',justifyContent:'center'},active:{backgroundColor:tableBlue,borderColor:tableBlue},text:{fontFamily:fonts.semibold,fontSize:11,color:tableBlue},activeText:{color:'#FFFFFF'}});
const s=StyleSheet.create({list:{gap:0},empty:{minHeight:120,alignItems:'center',justifyContent:'center',gap:12,padding:20},row:{flexDirection:'row',gap:12,paddingVertical:16,borderBottomWidth:1,borderBottomColor:'#EDF2FA'},dot:{width:8,height:8,backgroundColor:tableBlue,borderRadius:5,marginTop:5},copy:{flex:1,gap:8,minWidth:0},heading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8},title:{fontFamily:fonts.semibold,fontSize:12,lineHeight:20,color:'#20375A'},time:{fontFamily:fonts.regular,fontSize:10,color:'#7C8BA5'},description:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#415573'},secondary:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#71829B'},error:{fontFamily:fonts.regular,fontSize:12,color:'#CA4058'},trip:{paddingVertical:15,gap:8,borderBottomWidth:1,borderBottomColor:'#EDF2FA'},tripStatus:{fontFamily:fonts.semibold,fontSize:11},pages:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:12,paddingTop:16},buttons:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8}});
