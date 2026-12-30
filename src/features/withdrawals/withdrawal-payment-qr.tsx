import {useMemo} from 'react';
import {StyleSheet,Text,View} from 'react-native';
import Svg,{Path,Rect} from 'react-native-svg';
import {create} from 'qrcode';
import {fonts} from '../../constants/theme';

export function WithdrawalPaymentQr({payload}:{payload:string}){
 const matrix=useMemo(()=>{try{return create(payload,{errorCorrectionLevel:'M'}).modules;}catch{return null;}},[payload]);
 if(!matrix)return <Text style={s.error}>Chưa tạo được QR. Vui lòng dùng thông tin ngân hàng bên dưới.</Text>;
 let path='';for(let y=0;y<matrix.size;y++)for(let x=0;x<matrix.size;x++)if(matrix.get(y,x))path+=`M${x+4} ${y+4}h1v1h-1z`;
 return <View accessibilityLabel="Mã QR chuyển khoản ngân hàng" style={s.frame}><Svg width={208} height={208} viewBox={`0 0 ${matrix.size+8} ${matrix.size+8}`}><Rect width="100%" height="100%" fill="#FFFFFF"/><Path d={path} fill="#101828"/></Svg><View pointerEvents="none" style={[s.corner,s.topLeft]}/><View pointerEvents="none" style={[s.corner,s.topRight]}/><View pointerEvents="none" style={[s.corner,s.bottomLeft]}/><View pointerEvents="none" style={[s.corner,s.bottomRight]}/></View>;
}
const s=StyleSheet.create({frame:{alignItems:'center',justifyContent:'center',alignSelf:'center',backgroundColor:'#FFFFFF',padding:8,borderWidth:1,borderColor:'#DFE9FA',borderRadius:10,boxShadow:'0 4px 14px #2864C00B'},corner:{position:'absolute',width:21,height:21,borderColor:'#0866FF'},topLeft:{top:-1,left:-1,borderTopWidth:3,borderLeftWidth:3,borderTopLeftRadius:9},topRight:{top:-1,right:-1,borderTopWidth:3,borderRightWidth:3,borderTopRightRadius:9},bottomLeft:{bottom:-1,left:-1,borderBottomWidth:3,borderLeftWidth:3,borderBottomLeftRadius:9},bottomRight:{bottom:-1,right:-1,borderBottomWidth:3,borderRightWidth:3,borderBottomRightRadius:9},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#9C6619'}});
