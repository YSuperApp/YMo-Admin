import {Pressable,ScrollView,Text,View} from 'react-native';
import Wallet from 'lucide-react-native/icons/wallet';
import Coins from 'lucide-react-native/icons/coins';
import CreditCard from 'lucide-react-native/icons/credit-card';
import Landmark from 'lucide-react-native/icons/landmark';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import {walletTypes} from '../../services/admin-system-wallet';
import {withdrawalStatuses} from '../../services/admin-withdrawals';
import {financeMoney,financeTime,inFinancePeriod,type FinanceTab} from './finance-model';
import type {FinanceData} from './use-finance';
import {FinanceLink} from './finance-panels';
import {financeStyles as s} from './finance-styles';

export type FinanceRow={id:string;time:string;type:string;party:string;amount:string;status:string;note:string;kind:'fee'|'refund'|'withdrawal'|'other';complete:boolean};
export function financeRows(data:FinanceData,tab:FinanceTab):FinanceRow[]{
 const {overview}=data;if(!overview)return [];
 const inPeriod=(value:string)=>inFinancePeriod(value,overview.fromDate,overview.toDate);
 if(tab==='withdrawals')return (data.withdrawals?.items??[]).filter(row=>inPeriod(row.createdAt)).map(row=>({id:row.id,time:row.createdAt,type:'Rút tiền tài xế',party:row.driverName,amount:'-'+row.amount,status:withdrawalStatuses[row.status],note:row.note||row.transferReference||'Yêu cầu rút tiền về ngân hàng',kind:'withdrawal',complete:row.status==='Completed'}));
 return (data.wallet?.items??[]).filter(row=>inPeriod(row.createdAt)&&(tab!=='refunds'||row.type==='CustomerRefund')).map(row=>({id:row.id,time:row.createdAt,type:walletTypes[row.type],party:row.type==='PlatformFee'?'Hệ thống':row.type==='TripPayout'?'Tài xế':'Khách hàng',amount:row.balanceChange!=='0'?row.balanceChange:row.tripHeldChange,status:row.type==='CustomerRefund'?'Đã hoàn':'Đã ghi nhận',note:row.description,kind:row.type==='PlatformFee'?'fee':row.type==='CustomerRefund'?'refund':'other',complete:true}));
}
export function FinanceTransactions({data,tab,onTab,loading,onAll}:{data:FinanceData;tab:FinanceTab;onTab:(tab:FinanceTab)=>void;loading:boolean;onAll:()=>void}){
 const rows=financeRows(data,tab),tabs:{id:FinanceTab;label:string}[]=[{id:'recent',label:'Giao dịch gần đây'},{id:'withdrawals',label:'Rút tiền tài xế'},{id:'refunds',label:'Hoàn tiền'}];
 return <View style={s.card}>
  <View style={s.tableTop}><View style={s.tableTabs}>{tabs.map(item=><Pressable key={item.id} accessibilityRole="tab" accessibilityState={{selected:tab===item.id}} onPress={()=>onTab(item.id)} style={[s.tableTab,tab===item.id&&s.tableTabActive]}><Text style={[s.tableTabText,tab===item.id&&s.tableTabTextActive]}>{item.label}</Text></Pressable>)}</View><FinanceLink label={tab==='withdrawals'?'Xem tất cả rút tiền':'Xem tất cả giao dịch'} onPress={onAll}/></View>
  {rows.length>0?<ScrollView horizontal contentContainerStyle={{flexGrow:1}}><View style={[s.table,{flex:1}]}>
   <View style={s.tableHeader}>{['Mã giao dịch','Thời gian','Loại giao dịch','Đối tượng','Số tiền','Trạng thái','Ghi chú'].map((label,index)=><View key={label} style={[s.tableCell,index===6&&s.wideCell,index===4&&s.amountCell]}><Text style={s.headerText}>{label}</Text></View>)}</View>
   {rows.map(row=>{const Icon=row.kind==='fee'?Coins:row.kind==='withdrawal'?Landmark:row.kind==='refund'?RotateCcw:CreditCard,color=row.kind==='fee'?'#EBA228':row.kind==='withdrawal'?'#0866FF':row.kind==='refund'?'#FF6176':'#09AE73';return <View key={row.id} style={s.tableRow}>
    <View style={s.tableCell}><Text numberOfLines={1} style={s.bodyText}>{row.id.slice(0,13).toUpperCase()}</Text></View>
    <View style={s.tableCell}><Text style={s.bodyText}>{financeTime(row.time)}</Text></View>
    <View style={[s.tableCell,s.transactionType]}><Icon size={14} color={color}/><Text style={[s.bodyText,{flex:1}]}>{row.type}</Text></View>
    <View style={s.tableCell}><Text style={s.bodyText}>{row.party}</Text></View>
    <View style={[s.tableCell,s.amountCell]}><Text style={[s.bodyText,{fontWeight:'700',color:row.amount.startsWith('-')?'#F24C62':'#079B5D'}]}>{row.amount.startsWith('-')?'':'+'}{financeMoney(row.amount)}</Text></View>
    <View style={s.tableCell}><View style={[s.status,{backgroundColor:row.complete?'#E4F8ED':'#FFF5DD'}]}><Text style={[s.statusText,{color:row.complete?'#13965F':'#C88E20'}]}>{row.status}</Text></View></View>
    <View style={[s.tableCell,s.wideCell]}><Text numberOfLines={2} style={s.bodyText}>{row.note}</Text></View>
   </View>;})}
  </View></ScrollView>:<View style={s.emptyTable}><Wallet size={28} color="#A0B0C7"/><Text style={s.emptyTitle}>{loading?'Đang tải dữ liệu…':'Chưa có giao dịch trong kỳ'}</Text><Text style={s.note}>{'Các giao dịch được ghi nhận sẽ xuất hiện trong danh sách.'}</Text></View>}
  <View style={s.tableFooter}><Text style={s.chartNote}>{rows.length} giao dịch hiển thị · Tối đa 50 giao dịch gần nhất</Text><Text style={s.chartNote}>Theo thời gian tạo · Giờ Việt Nam</Text></View>
 </View>;
}
