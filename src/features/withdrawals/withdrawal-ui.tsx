import {StyleSheet,Text,View} from 'react-native';
import {fonts} from '../../constants/theme';
import {withdrawalStatuses,type WithdrawalStatus} from '../../services/admin-withdrawals';

const tones:Record<WithdrawalStatus,{color:string;backgroundColor:string}>={Pending:{color:'#9C6619',backgroundColor:'#FFF6E7'},Processing:{color:'#0866FF',backgroundColor:'#EDF4FF'},Completed:{color:'#178257',backgroundColor:'#EAF8F1'},Rejected:{color:'#BA3751',backgroundColor:'#FFF0F3'},Cancelled:{color:'#6D7C91',backgroundColor:'#F1F3F6'}};
export function WithdrawalBadge({status}:{status:WithdrawalStatus}){return <View style={[s.badge,{backgroundColor:tones[status].backgroundColor}]}><Text style={[s.text,{color:tones[status].color}]}>{withdrawalStatuses[status]}</Text></View>;}
const s=StyleSheet.create({badge:{alignSelf:'flex-start',borderRadius:6,paddingHorizontal:9,paddingVertical:5},text:{fontFamily:fonts.medium,fontSize:10,lineHeight:16}});
