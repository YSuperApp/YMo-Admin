import {router} from 'expo-router';
import {useState} from 'react';
import {ActivityIndicator,Platform,ScrollView,Text,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Coins from 'lucide-react-native/icons/coins';
import Wallet from 'lucide-react-native/icons/wallet';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import CarFront from 'lucide-react-native/icons/car-front';
import Layers from 'lucide-react-native/icons/layers';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Download from 'lucide-react-native/icons/download';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {useAuth} from '../../contexts/auth-context';
import {rangeLabels,type Range,type Section} from '../../constants/dashboard';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';
import {FinanceChart,RevenueMix} from './finance-charts';
import {CashflowPanel,WithdrawalPanel,type Glyph} from './finance-panels';
import {FinanceTransactions,financeRows} from './finance-transactions';
import {financeCsv,financeMoney,type FinanceTab} from './finance-model';
import {useFinance} from './use-finance';
import {financeStyles as s} from './finance-styles';

function Metric({label,value,icon:Icon,color,tint,foot,blue=false}:{label:string;value:string|number|null;icon:Glyph;color:string;tint:string;foot:string;blue?:boolean}){
 const mobile=useWindowDimensions().width<600;
 return <View style={[s.metric,mobile&&{flexBasis:'auto',flexGrow:0,width:'100%'},blue&&s.metricBlue]}>{blue&&<View style={s.wave}/>}<View style={s.metricMain}><View style={[s.iconBox,{backgroundColor:blue?'#FFFFFF30':tint}]}><Icon size={22} color={blue?'#FFFFFF':color}/></View><View style={s.metricCopy}><Text style={[s.metricLabel,blue&&{color:'#E6F0FF'}]}>{label}</Text><Text selectable style={[s.metricAmount,blue&&{color:'#FFFFFF'}]}>{financeMoney(value)}</Text></View></View><Text style={[s.metricFoot,blue&&{color:'#D6E8FF'}]}>{foot}</Text></View>;
}
export function FinanceWorkspace(){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,stack=width<1100;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[range,setRange]=useState<Range>('today'),[tab,setTab]=useState<FinanceTab>('recent'),[notice,setNotice]=useState('');
 const {data,loading,errors,reload}=useFinance(range,tab,allowed);
 const revenue=data.overview?.metrics.platformRevenue,change=revenue?.changePercent;
 const trend=typeof change==='number'&&Number.isFinite(change)?`${change>=0?'▲ +':'▼ '}${change.toLocaleString('vi-VN',{maximumFractionDigits:1})}% so với kỳ trước`:'Chưa có kỳ so sánh';
 const to=data.overview?.toDate?.slice(0,10),day=to?to.split('-').reverse().join('/'):new Date().toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
 function navigate(section:Section){setDrawer(false);if(section!=='finance')router.push({pathname:'/dashboard',params:{section}});}
 function exportReport(){
  if(Platform.OS!=='web')return;
  const rows=financeRows(data,tab);
  const report=financeCsv([
   ['Báo cáo tài chính YMo',rangeLabels[range]],['Từ ngày',data.overview?.fromDate??''],['Đến ngày',data.overview?.toDate??''],
   ['Phạm vi','Các chỉ số hiện có và tối đa 50 giao dịch gần nhất đang hiển thị; ô trống là chưa có dữ liệu'],
   ['Doanh thu nền tảng trong kỳ',revenue?.value??''],['Phí nền tảng lũy kế',data.wallet?.totalPlatformFees??''],['Tiền chuyến tạm giữ hiện tại',data.wallet?.tripHeldBalance??''],[],
   ['Mã giao dịch','Thời gian','Loại','Đối tượng','Số tiền VND','Trạng thái','Nội dung'],...rows.map(row=>[row.id,row.time,row.type,row.party,row.amount,row.status,row.note]),
  ]);
  const url=URL.createObjectURL(new Blob([report],{type:'text/csv;charset=utf-8;'})),link=document.createElement('a');link.href=url;link.download=`YMo-tai-chinh-${range}-${to??'hien-tai'}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Đã xuất báo cáo từ dữ liệu đang hiển thị.');
 }
 if(!user)return null;
 return <SafeAreaView edges={['top','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="finance" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,width<600&&s.mobileContent]}>
    <View style={s.header}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>Tài chính</Text><Text style={s.subtitle}>Theo dõi doanh thu, chi phí và dòng tiền của hệ thống YMo.</Text></View><View style={[s.toolbar,width<600&&{width:width-24,maxWidth:width-24}]}><View style={s.date}><CalendarDays size={16} color="#0866FF"/><TableSelect compact label="Khoảng thời gian tài chính" value={range} onChange={value=>{setRange(value as Range);setNotice('');}} options={[{value:'today',label:`Hôm nay (${day})`},{value:'week',label:'7 ngày qua'},{value:'month',label:'30 ngày qua'}]}/></View><TableButton label="Tải lại" icon={RefreshCw} disabled={loading||!allowed} onPress={reload}/><TableButton label="Xuất báo cáo" icon={Download} onPress={exportReport} disabled={loading||!allowed||Platform.OS!=='web'||!data.overview}/></View></View>
    {!allowed?<Text accessibilityRole="alert" style={s.errorText}>Bạn chưa có quyền xem tài chính hệ thống.</Text>:<>
     {errors.length>0&&<View style={s.errorBox}><Text accessibilityRole="alert" style={s.errorText}>{errors.join(' ')}</Text><View style={{alignSelf:'flex-start'}}><TableButton label="Thử lại" onPress={reload} disabled={loading}/></View></View>}
     {!!notice&&<Text accessibilityRole="status" style={s.notice}>{notice}</Text>}
     <View testID="financial-summaries" style={[s.metrics,width<600&&s.stack]}>
      <Metric label="Doanh thu nền tảng" value={revenue?.value??null} icon={Coins} color="#FFFFFF" tint="#FFFFFF" foot={loading?'Đang tải…':trend} blue/>
      <Metric label="Tổng tiền khách thanh toán" value={data.summary?.metrics.customerPayments.value??null} icon={Wallet} color="#07A96D" tint="#E5F9EC" foot="Trong kỳ đã chọn"/>
      <Metric label="Thu nhập tài xế" value={data.summary?.metrics.driverIncome.value??null} icon={CarFront} color="#9D4BFA" tint="#F1E7FF" foot="Trong kỳ đã chọn"/>
      <Metric label="Phí nền tảng thu được" value={data.summary?.metrics.platformFees.value??null} icon={Layers} color="#F2A126" tint="#FFF4E3" foot="Trong kỳ đã chọn"/>
      <Metric label="Tiền tạm giữ" value={data.wallet?.tripHeldBalance??null} icon={ShieldCheck} color="#C28B21" tint="#FFF7E5" foot="Tiền chuyến đang chờ quyết toán"/>
      <Metric label="Tiền hoàn cho khách" value={data.summary?.metrics.customerRefunds.value??null} icon={RotateCcw} color="#F94D64" tint="#FFECEF" foot="Trong kỳ đã chọn"/>
     </View>
     {loading&&<View style={{alignItems:'center'}}><ActivityIndicator size="small" color="#0866FF" accessibilityLabel="Đang tải tài chính"/></View>}
     <View style={[s.chartRow,stack&&s.stack]}><FinanceChart points={data.overview?.chart??null} loading={loading}/><RevenueMix shares={data.summary?.services??null}/></View>
     <View style={[s.middleRow,stack&&s.stack]}><CashflowPanel flow={data.summary?.cashflow??null} held={data.wallet?.tripHeldBalance??null} rangeLabel={range==='today'?'trong ngày':'trong kỳ'}/><WithdrawalPanel data={data} onView={()=>router.push('/withdrawals')}/></View>
     <FinanceTransactions data={data} tab={tab} onTab={setTab} loading={loading} onAll={()=>router.push(tab==='withdrawals'?'/withdrawals':'/system-wallet')}/>
     <Text style={s.chartNote}>Doanh thu và giao dịch theo kỳ đã chọn · Tạm giữ là số dư hiện tại · Số yêu cầu rút tiền lũy kế.</Text>
    </>}
   </ScrollView>
  </View></View><MobileSidebar active="finance" onNavigate={navigate} width={260} open={drawer} onClose={()=>setDrawer(false)}/></SafeAreaView>;
}
