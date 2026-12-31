import {Pressable,ScrollView,Text,View} from 'react-native';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import {walletMoney,walletTypes,type WalletEntry} from '../../services/admin-system-wallet';
import {walletPages} from './wallet-model';
import {walletStyles as s} from './wallet-styles';

export const walletTime=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
export function WalletLedger({entries}:{entries:WalletEntry[]}){
 return <ScrollView horizontal contentContainerStyle={{flexGrow:1}}><View style={s.table}>
  <View style={s.tableHeader}>{['Mã giao dịch','Thời gian','Loại giao dịch','Số tiền','Số dư sau giao dịch','Trạng thái','Nội dung'].map((label,index)=><View key={label} style={[s.cell,index===0&&s.idCell,index===2&&s.typeCell,(index===3||index===4)&&s.moneyCell,index===5&&s.statusCell,index===6&&s.descriptionCell]}><Text style={s.columnLabel}>{label}</Text></View>)}</View>
  {entries.map(entry=>{
   const negative=entry.balanceChange.startsWith('-'),zero=entry.balanceChange==='0',color=zero?'#7B8DA6':negative?'#F04455':'#079B50',Icon=negative?ArrowUp:ArrowDown;
   return <View key={entry.id} style={s.row}>
    <View style={[s.cell,s.idCell]}><Text selectable style={s.text}>{`TXN-${entry.sequence.padStart(6,'0')}`}</Text></View>
    <View style={s.cell}><Text style={s.text}>{walletTime(entry.createdAt)}</Text></View>
    <View style={[s.cell,s.typeCell,s.rowType]}><View style={[s.arrow,{backgroundColor:negative?'#FFE3E6':zero?'#EDF2FA':'#DDF8E8'}]}><Icon size={13} color={color}/></View><Text style={[s.text,{flex:1}]}>{walletTypes[entry.type]}</Text></View>
    <View style={[s.cell,s.moneyCell]}><Text selectable style={[s.movement,{color}]}>{negative||zero?'':'+'}{walletMoney(entry.balanceChange)}</Text></View>
    <View style={[s.cell,s.moneyCell]}><Text selectable style={[s.text,{fontWeight:'700'}]}>{walletMoney(entry.balanceAfter)}</Text></View>
    <View style={[s.cell,s.statusCell]}><View style={s.badge}><Text style={s.badgeText}>Thành công</Text></View></View>
    <View style={[s.cell,s.descriptionCell]}><Text style={s.description}>{entry.description}</Text><Text style={s.tripCode}>{entry.tripCode}</Text></View>
   </View>;
  })}
 </View></ScrollView>;
}
export function WalletPagination({page,pages,disabled,onPage}:{page:number;pages:number;disabled:boolean;onPage:(page:number)=>void}){
 return <View style={s.pager}><Pressable accessibilityRole="button" accessibilityLabel="Trang trước" disabled={disabled||page<=1} accessibilityState={{disabled:disabled||page<=1}} onPress={()=>onPage(page-1)} style={[s.pageButton,(disabled||page<=1)&&{opacity:.4}]}><ChevronLeft size={16} color="#6E84A7"/></Pressable>
  {walletPages(page,pages).map((item,index)=>item==='…'?<Text key={`gap-${index}`} style={s.ellipsis}>…</Text>:<Pressable key={item} accessibilityRole="button" accessibilityLabel={`Trang ${item}`} accessibilityState={{selected:page===item,disabled}} disabled={disabled} onPress={()=>onPage(item)} style={[s.pageButton,page===item&&s.pageActive,disabled&&{opacity:.6}]}><Text style={[s.pageText,page===item&&s.pageActiveText]}>{item}</Text></Pressable>)}
  <Pressable accessibilityRole="button" accessibilityLabel="Trang sau" disabled={disabled||page>=pages} accessibilityState={{disabled:disabled||page>=pages}} onPress={()=>onPage(page+1)} style={[s.pageButton,(disabled||page>=pages)&&{opacity:.4}]}><ChevronRight size={16} color="#6E84A7"/></Pressable>
 </View>;
}
