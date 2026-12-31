import type {ComponentType} from 'react';
import {Pressable,Text,View} from 'react-native';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ChartNoAxesCombined from 'lucide-react-native/icons/chart-no-axes-combined';
import Landmark from 'lucide-react-native/icons/landmark';
import CreditCard from 'lucide-react-native/icons/credit-card';
import Clock from 'lucide-react-native/icons/clock';
import Check from 'lucide-react-native/icons/check';
import X from 'lucide-react-native/icons/x';
import Wallet from 'lucide-react-native/icons/wallet';
import type {FinanceData} from './use-finance';
import type {FinanceCashflow} from '../../services/admin-finance';
import {financeMoney} from './finance-model';
import {financeStyles as s} from './finance-styles';

export type Glyph=ComponentType<{size?:number;color?:string;strokeWidth?:number}>;
export function FinanceLink({label,onPress}:{label:string;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.link}><Text style={s.linkText}>{label}</Text><ArrowRight size={12} color="#0866FF"/></Pressable>;}
export function CashflowPanel({held,rangeLabel,flow}:{held:string|null;rangeLabel:string;flow:FinanceCashflow|null}){
 const rows=[{label:'Tiền online nhận từ khách',value:flow?.customerReceipts,sign:'+',icon:ArrowDown,color:'#0AA86B',tint:'#E2F8ED'},{label:'Tiền chuyến chuyển ví tài xế',value:flow?.driverPayments,sign:'-',icon:ArrowUp,color:'#F65460',tint:'#FFF0F1'},{label:'Hoàn tiền cho khách',value:flow?.customerRefunds,sign:'-',icon:ArrowRight,color:'#E59A25',tint:'#FFF4DE'},{label:'Chi phí vận hành',value:flow?.operatingCosts,sign:'-',icon:ArrowUp,color:'#CF9A36',tint:'#FFF6E5'}];
 return <View style={[s.card,s.middleCard]}><View style={s.cardTitleRow}><ChartNoAxesCombined size={17} color="#0866FF"/><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Dòng tiền {rangeLabel}</Text></View>
  <View style={s.flowRows}>{rows.map(item=><View key={item.label} style={s.flowRow}><View style={[s.flowIcon,{backgroundColor:item.tint}]}><item.icon size={13} color={item.color}/></View><Text style={s.flowLabel}>{item.label}</Text><Text style={[s.flowValue,{color:item.value?item.color:'#8190A6'}]}>{item.value&&BigInt(item.value)>0?item.sign:''}{financeMoney(item.value)}</Text></View>)}<View style={[s.flowRow,s.flowNet]}><View style={[s.flowIcon,{backgroundColor:'#EAF2FF'}]}><Wallet size={13} color="#0866FF"/></View><Text style={[s.flowLabel,{fontWeight:'700'}]}>Dòng tiền chuyến ròng</Text><Text style={s.flowValue}>{financeMoney(flow?.tripNet)}</Text></View></View><Text style={s.chartNote}>Không gồm tiền mặt tài xế nhận trực tiếp. Chi phí vận hành chưa được theo dõi.</Text>
  <View style={s.holdStrip}><Clock size={14} color="#B38425"/><Text style={s.holdLabel}>Tiền chuyến tạm giữ hiện tại</Text><Text style={s.holdValue}>{financeMoney(held)}</Text></View>
 </View>;
}
export function WithdrawalPanel({data,onView}:{data:FinanceData;onView:()=>void}){
 const rows=[{label:'Tổng yêu cầu',count:data.counts?.total,icon:CreditCard,tint:'#FFF0ED',color:'#ED6C30'},{label:'Chờ xử lý',count:data.counts?.pending,icon:Clock,tint:'#FFF5E6',color:'#E19B29'},{label:'Đang xử lý',count:data.counts?.processing,icon:Landmark,tint:'#EBF3FF',color:'#0866FF'},{label:'Đã chuyển tiền',count:data.counts?.completed,icon:Check,tint:'#E2F8ED',color:'#0DA765'},{label:'Đã từ chối',count:data.counts?.rejected,icon:X,tint:'#FFF0F1',color:'#F54C60'}];
 return <View style={[s.card,s.middleCard]}><View style={s.cardHeading}><View style={s.cardTitleRow}><CreditCard size={17} color="#0866FF"/><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Yêu cầu rút tiền tài xế</Text></View><FinanceLink label="Xem tất cả yêu cầu rút tiền" onPress={onView}/></View><View style={s.flowRows}>{rows.map(item=><View key={item.label} style={s.flowRow}><View style={[s.flowIcon,{backgroundColor:item.tint}]}><item.icon size={13} color={item.color}/></View><Text style={s.flowLabel}>{item.label}</Text><View style={[s.countBadge,{backgroundColor:item.tint}]}><Text style={[s.countText,{color:item.color}]}>{item.count??'—'}</Text></View></View>)}</View><Text style={s.chartNote}>Tổng yêu cầu lũy kế ở từng trạng thái.</Text></View>;
}
