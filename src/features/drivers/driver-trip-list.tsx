import {StyleSheet,Text,View} from 'react-native';
import CircleX from 'lucide-react-native/icons/circle-x';
import CreditCard from 'lucide-react-native/icons/credit-card';
import {fonts} from '../../constants/theme';
import type {DriverTrip} from '../../services/admin-driver-details';
import {DetailIcon} from './driver-detail-ui';

export function DriverTripList({trips}:{trips:DriverTrip[]}){
 return <View style={s.list}>
  {trips.map((trip,index)=>{
   const cancelled=trip.status==='cancelled';
   const time=new Date(trip.endedAt).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'});
   const date=new Date(trip.endedAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
   const service=trip.vehicleType===1?'YMo Bike':trip.vehicleType===2?`YMo Car${trip.seatCount?` (${trip.seatCount} chỗ)`:''}`:trip.tripCode||trip.tripId.slice(0,8);
   const payment=trip.payment===0?'Thanh toán tiền mặt':trip.payment===1?'Thanh toán trực tuyến':'Chưa có thông tin thanh toán';
   return <View key={trip.id} style={[s.trip,index>0&&s.border]}>
    <View style={s.heading}><Text style={s.time}>{time} · {service}</Text><Text style={[s.status,{color:cancelled?'#D95700':'#07863D'}]}>{cancelled?'Đã hủy':'Hoàn thành'}</Text></View>
    <View style={s.body}>
     <View style={s.route}>
      <View style={s.place}><View style={s.pickup}/><Text selectable style={s.address}>{trip.pickupLabel||'—'}</Text></View>
      <View style={s.place}><DetailIcon name="map" size={15} color="#FF7900"/><Text selectable style={s.address}>{trip.destinationLabel||'—'}</Text></View>
     </View>
     <View style={s.price}><Text style={s.priceLabel}>{cancelled?'Giá dự kiến':'Giá chuyến'}</Text><Text style={s.fare}>{trip.fareAmount===null?'Chưa có':`${Number(trip.fareAmount).toLocaleString('vi-VN')} đ`}</Text></View>
    </View>
    <View style={s.meta}>
     <View style={s.metaItem}><DetailIcon name="map" size={13} color="#7D889E"/><Text style={s.metaText}>{trip.distanceMeters==null?'—':`${(trip.distanceMeters/1000).toLocaleString('vi-VN',{maximumFractionDigits:1})} km`}</Text></View>
     <View style={s.separator}/>
     <View style={s.metaItem}>{cancelled?<CircleX size={14} color="#7D889E" aria-hidden/>:<CreditCard size={14} color="#7D889E" aria-hidden/>}<Text style={s.metaText}>{cancelled?'Chuyến đi đã hủy':payment}</Text></View>
     <Text style={s.date}>{date}</Text>
    </View>
   </View>;
  })}
 </View>;
}

const s=StyleSheet.create({list:{backgroundColor:'#FFFFFF'},trip:{paddingVertical:14,gap:9},border:{borderTopWidth:1,borderTopColor:'#DCE3EE'},heading:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between',gap:12},time:{flex:1,fontFamily:fonts.medium,fontSize:12,lineHeight:19,color:'#738098'},status:{fontFamily:fonts.semibold,fontSize:11,lineHeight:19},body:{flexDirection:'row',gap:14,alignItems:'flex-start'},route:{flex:1,minWidth:0,gap:7},place:{flexDirection:'row',alignItems:'flex-start',gap:9},pickup:{width:10,height:10,borderWidth:2,borderColor:'#0674FF',borderRadius:5,marginHorizontal:2.5,marginTop:4},address:{flex:1,fontFamily:fonts.regular,fontSize:12,lineHeight:19,color:'#222E46'},price:{alignItems:'flex-end',gap:4,maxWidth:'42%'},priceLabel:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#7D8799'},fare:{fontFamily:fonts.bold,fontSize:18,lineHeight:24,color:'#161D38'},meta:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:9},metaItem:{flexDirection:'row',alignItems:'center',gap:5},metaText:{fontFamily:fonts.regular,fontSize:10,lineHeight:17,color:'#7D889E'},separator:{height:11,width:1,backgroundColor:'#D5DCE8'},date:{fontFamily:fonts.regular,fontSize:10,lineHeight:17,color:'#7D889E',marginLeft:'auto'}});
