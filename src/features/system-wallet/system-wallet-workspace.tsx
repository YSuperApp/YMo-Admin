import {router} from 'expo-router';
import {LinearGradient} from 'expo-linear-gradient';
import {useEffect,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,Text,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Wallet from 'lucide-react-native/icons/wallet';
import CirclePlus from 'lucide-react-native/icons/circle-plus';
import Upload from 'lucide-react-native/icons/upload';
import Info from 'lucide-react-native/icons/info';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailPanel} from '../../components/dashboard/detail-panel';
import type {Section} from '../../constants/dashboard';
import {useAuth} from '../../contexts/auth-context';
import {getSystemWallet,walletMoney,walletTypes,type SystemWalletView,type WalletQuery,type WalletType} from '../../services/admin-system-wallet';
import {TableButton,TableSelect} from '../drivers/driver-table-controls';
import {WalletIllustration} from './wallet-illustration';
import {WalletLedger,WalletPagination,walletTime} from './wallet-ledger';
import {walletDateBounds,type WalletDateRange} from './wallet-model';
import {walletStyles as s} from './wallet-styles';

const initial:WalletQuery={page:1,pageSize:20,type:''};
export function SystemWalletWorkspace(){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,mobile=width<760,compactHero=width<1360;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[query,setQuery]=useState<WalletQuery>(initial),[revision,setRevision]=useState(0);
 const [data,setData]=useState<SystemWalletView|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [dateRange,setDateRange]=useState<WalletDateRange>('all'),[status,setStatus]=useState<''|'posted'>(''),[action,setAction]=useState<'deposit'|'withdraw'|'info'|null>(null);
 useEffect(()=>{
  if(!allowed)return;
  const scope=new AbortController();
  const timer=setTimeout(()=>{
   setLoading(true);setError('');setData(null);
   getSystemWallet({...query,...walletDateBounds(dateRange),status},scope.signal).then(value=>{if(!scope.signal.aborted)setData(value);}).catch(reason=>{if(!scope.signal.aborted)setError(reason instanceof Error?reason.message:'Không tải được ví hệ thống.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});
  },0);
  return()=>{clearTimeout(timer);scope.abort();};
 },[allowed,query,revision,dateRange,status]);
 function navigate(section:Section){setDrawer(false);if(section!=='system-wallet')router.push({pathname:'/dashboard',params:{section}});}
 const pages=Math.max(1,Math.ceil((data?.totalCount??0)/query.pageSize));
 const entries=data?.items??[];
 const first=(query.page-1)*query.pageSize+1,last=first+(data?.items.length??0)-1;
 const countText=`Hiển thị ${data?.items.length?first:0} – ${data?.items.length?last:0} trên ${data?.totalCount??0} giao dịch`;
 if(!user)return null;
 return <SafeAreaView edges={['top','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="system-wallet" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content,mobile&&s.mobileContent]}>
    <View style={s.heading}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={s.title}>Ví admin</Text><Text style={s.subtitle}>Quản lý số dư ví và lịch sử giao dịch của hệ thống YMo.</Text></View><TableButton label="Tải lại" onPress={()=>setRevision(value=>value+1)} disabled={loading||!allowed}/></View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Bạn chưa có quyền xem ví hệ thống.</Text>:<>
     <LinearGradient colors={['#0055E8','#0873FF']} start={{x:0,y:1}} end={{x:1,y:0}} style={s.hero}>
      <View pointerEvents="none" style={s.waveOne}/><View pointerEvents="none" style={s.waveTwo}/>
      <View testID="financial-summaries" style={[s.heroRow,compactHero&&s.heroMobile]}>
       {!compactHero&&<View style={s.illustration}><WalletIllustration/></View>}
       <View style={[s.balance,compactHero&&s.balanceMobile]}><View style={s.balanceLabelRow}><Text style={s.balanceLabel}>Số dư ví hệ thống</Text><Pressable accessibilityRole="button" accessibilityLabel="Thông tin số dư ví" onPress={()=>setAction('info')} style={s.info}><Info size={15} color="#BBDFFF"/></Pressable></View><Text selectable numberOfLines={1} adjustsFontSizeToFit minimumFontScale={.5} style={[s.balanceAmount,mobile&&s.balanceAmountMobile]}>{data?walletMoney(data.balance):'—'}</Text><Text style={s.balanceCaption}>Tiền khả dụng trong ví hệ thống</Text></View>
       <View style={[s.heroActions,compactHero&&s.heroActionsMobile]}><Pressable accessibilityRole="button" accessibilityLabel="Nạp tiền vào ví" disabled={loading||!data} onPress={()=>setAction('deposit')} style={({pressed})=>[s.heroButton,pressed&&{opacity:.8},(loading||!data)&&{opacity:.6}]}><CirclePlus size={18} color="#0866FF"/><Text style={s.heroButtonText}>Nạp tiền vào ví</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Rút tiền khỏi ví" disabled={loading||!data} onPress={()=>setAction('withdraw')} style={({pressed})=>[s.heroButton,s.heroButtonOutline,pressed&&{opacity:.8},(loading||!data)&&{opacity:.6}]}><Upload size={18} color="#FFFFFF"/><Text style={[s.heroButtonText,s.heroButtonTextOutline]}>Rút tiền khỏi ví</Text></Pressable></View>
      </View>
     </LinearGradient>
     <View style={s.card}>
      <View style={s.tableTop}><View style={s.tableHeading}><View style={s.tableIcon}><Wallet size={22} color="#0866FF"/></View><View><Text accessibilityRole="header" aria-level={2} style={s.tableTitle}>Lịch sử giao dịch ví</Text><Text style={s.note}>{data?`Cập nhật: ${walletTime(data.updatedAt)}`:'Theo dõi biến động số dư ví hệ thống'}</Text></View></View>
       <View style={[s.filters,mobile&&{width:width-66,maxWidth:width-66}]}><TableSelect compact label="Loại giao dịch" value={query.type} onChange={type=>setQuery({...query,page:1,type:type as WalletType|''})} options={[{value:'',label:'Tất cả loại giao dịch'},...Object.entries(walletTypes).map(([value,label])=>({value,label}))]}/><TableSelect compact label="Trạng thái giao dịch" value={status} onChange={value=>{setStatus(value as ''|'posted');setQuery({...query,page:1});}} options={[{value:'',label:'Tất cả trạng thái'},{value:'posted',label:'Thành công'}]}/><View style={s.dateFilter}><CalendarDays size={15} color="#0866FF"/><TableSelect compact label="Thời gian giao dịch" value={dateRange} onChange={value=>{setDateRange(value as WalletDateRange);setQuery({...query,page:1});}} options={[{value:'all',label:'Mọi thời gian'},{value:'today',label:'Hôm nay'},{value:'month',label:'Tháng này'}]}/></View></View>
      </View>
      {loading?<View style={s.feedback}><ActivityIndicator color="#0866FF" accessibilityLabel="Đang tải ví hệ thống"/><Text style={s.note}>Đang tải giao dịch…</Text></View>:error?<View style={s.feedback}><Text accessibilityRole="alert" style={s.error}>{error}</Text><TableButton label="Thử lại" onPress={()=>setRevision(value=>value+1)}/></View>:entries.length?<WalletLedger entries={entries}/>:<View style={s.feedback}><Wallet size={34} color="#92A4BE"/><Text style={s.emptyTitle}>Chưa có giao dịch</Text><Text style={s.note}>{dateRange!=='all'?'Không có giao dịch phù hợp trên trang đang xem.':'Các giao dịch được ghi nhận sẽ xuất hiện tại đây.'}</Text></View>}
      <View style={s.footer}><Text accessibilityLiveRegion="polite" style={s.note}>{countText}</Text><View style={{flexDirection:'row',alignItems:'center',gap:12,flexWrap:'wrap'}}><TableSelect compact label="Số giao dịch mỗi trang" value={String(query.pageSize)} onChange={value=>setQuery({...query,page:1,pageSize:Number(value)})} options={[{value:'20',label:'20 / trang'},{value:'50',label:'50 / trang'}]}/><WalletPagination page={query.page} pages={pages} disabled={loading||!data} onPage={page=>setQuery({...query,page})}/></View></View>
      {dateRange!=='all'&&<Text style={[s.note,s.filterNote]}>Giao dịch trong khoảng đã chọn, theo múi giờ Việt Nam.</Text>}
     </View>
    </>}
   </ScrollView>
  </View></View><MobileSidebar active="system-wallet" onNavigate={navigate} width={260} open={drawer} onClose={()=>setDrawer(false)}/>
  <DetailPanel title={action==='deposit'?'Nạp tiền vào ví':action==='withdraw'?'Rút tiền khỏi ví':action==='info'?'Số dư ví hệ thống':null} subtitle="Ví admin · YMo" maxWidth={460} onClose={()=>setAction(null)}><View style={s.dialog}><Text style={s.dialogText}>{action==='info'?'Đây là số tiền khả dụng thuộc ví hệ thống. Tiền chuyến đang tạm giữ được theo dõi riêng tại trang Tài chính.':`Chức năng ${action==='deposit'?'nạp tiền vào':'rút tiền khỏi'} ví hiện chưa được hỗ trợ. Chưa có giao dịch nào được thực hiện.`}</Text><View style={{alignSelf:'flex-end'}}><TableButton label="Đã hiểu" primary onPress={()=>setAction(null)}/></View></View></DetailPanel>
 </SafeAreaView>;
}
