import {router} from 'expo-router';
import {useEffect,useRef,useState} from 'react';
import {ActivityIndicator,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import type {Section} from '../../constants/dashboard';
import {colors,fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {changePlatformFee,getPlatformFee,parsePlatformFeeRate,type PlatformFeePolicy,type PlatformFeeSettings} from '../../services/admin-platform-fee';
import {TableButton} from '../drivers/driver-table-controls';

const money=(value:number)=>value.toLocaleString('vi-VN')+'đ';
const percent=(value:number)=>value.toLocaleString('vi-VN',{maximumFractionDigits:2})+'%';
const time=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});

function FeeEditor({current,busy,onSave}:{current:PlatformFeePolicy;busy:boolean;onSave:(rate:number,note:string)=>void}){
 const [text,setText]=useState(String(current.ratePercent)),[note,setNote]=useState('');
 const rate=parsePlatformFeeRate(text),valid=rate!==null;
 const changed=valid&&(rate!==current.ratePercent||!!note.trim());
 const fee=rate===null?null:Math.round(100000*rate/100);
 return <View style={s.editorRow}>
  <View style={[s.card,s.editor]}>
   <Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Cập nhật phí nền tảng</Text>
   <Text style={s.description}>Mức phí mới áp dụng cho các chuyến được tạo sau khi lưu.</Text>
   <View style={s.field}><Text style={s.label}>Tỷ lệ phí (%)</Text><View style={[s.rateInput,!valid&&s.invalid]}><TextInput accessibilityLabel="Tỷ lệ phí nền tảng" aria-invalid={!valid} value={text} onChangeText={setText} keyboardType="decimal-pad" editable={!busy} maxLength={6} style={s.rateText}/><Text style={s.rateSuffix}>%</Text></View>{!valid&&<Text accessibilityRole="alert" style={s.error}>Nhập từ 0 đến 100, tối đa 2 chữ số thập phân.</Text>}</View>
   <View style={s.field}><Text style={s.label}>Ghi chú thay đổi</Text><TextInput accessibilityLabel="Ghi chú thay đổi phí" value={note} onChangeText={setNote} maxLength={500} editable={!busy} multiline placeholder="Lý do cập nhật mức phí (không bắt buộc)…" placeholderTextColor="#98A4B5" style={s.note}/><Text style={s.meta}>{note.length}/500 ký tự</Text></View>
   <View style={s.formFooter}><Text style={s.hint}>Chuyến đã tạo giữ nguyên mức phí đã chốt.</Text><TableButton primary label={busy?'Đang lưu…':'Lưu cấu hình'} disabled={busy||!changed} onPress={()=>{if(rate!==null)onSave(rate,note.trim());}}/></View>
  </View>
  <View style={[s.card,s.preview]}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Minh họa mức phí</Text><Text style={s.description}>Với chuyến có cước 100.000đ</Text><View style={s.exampleLine}><Text style={s.body}>Cước chuyến</Text><Text style={s.value}>100.000đ</Text></View><View style={s.exampleLine}><Text style={s.body}>Phí nền tảng {rate===null?'':`(${percent(rate)})`}</Text><Text style={s.value}>{fee===null?'—':money(fee)}</Text></View><View style={[s.exampleLine,s.netLine]}><Text style={s.label}>Tài xế được hưởng</Text><Text style={s.netValue}>{fee===null?'—':money(100000-fee)}</Text></View><Text style={s.meta}>Phí được làm tròn đến đồng khi hoàn thành chuyến.</Text></View>
 </View>;
}

export function PlatformFeeWorkspace(){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,mobile=width<700;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false);
 const [data,setData]=useState<PlatformFeeSettings|null>(null),[loading,setLoading]=useState(true),[revision,setRevision]=useState(0);
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const saving=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useEffect(()=>{
  if(!allowed)return;const scope=new AbortController();
  const timer=setTimeout(()=>{setLoading(true);setError('');void getPlatformFee(scope.signal).then(value=>{if(!scope.signal.aborted)setData(value);}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được cấu hình.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});},0);
  return()=>{clearTimeout(timer);scope.abort();};
 },[allowed,revision]);
 function navigate(section:Section){
  setDrawer(false);if(section==='platform-fee')return;
  if(section==='trips'||section==='drivers'||section==='driver-registration'||section==='consultation'){router.push(section==='trips'?'/trips':section==='drivers'?'/drivers':section==='consultation'?'/consultation':'/driver-registration');return;}
  router.push({pathname:'/dashboard',params:{section}});
 }
 async function save(rate:number,note:string){
  if(!data||saving.current)return;saving.current=true;setBusy(true);setError('');setNotice('');
  try{const next=await changePlatformFee(data.current.version,rate,note);if(mounted.current){setData(next);setNotice('Đã cập nhật phí nền tảng. Mức mới áp dụng cho chuyến tạo sau thời điểm này.');}}
  catch(failure){if(mounted.current)setError(failure instanceof Error?failure.message:'Chưa lưu được cấu hình.');}
  finally{saving.current=false;if(mounted.current)setBusy(false);}
 }
 if(!user)return null;
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="platform-fee" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,mobile&&s.compact]}>
    <View style={s.heading}><View style={s.headingText}><Text accessibilityRole="header" aria-level={1} style={s.title}>Phí nền tảng</Text><Text style={s.description}>Quản lý tỷ lệ phí áp dụng chung cho các dịch vụ.</Text></View>{allowed&&<TableButton label="Tải lại" disabled={busy||loading} onPress={()=>{setNotice('');setRevision(value=>value+1);}}/>}</View>
    {!allowed?<Text accessibilityRole="alert" style={s.error}>Chỉ Super Admin được quản lý phí nền tảng.</Text>:<>
     {!!error&&<View style={s.errorBox}><Text accessibilityRole="alert" style={s.error}>{error}</Text><TableButton label="Tải lại cấu hình" disabled={busy||loading} onPress={()=>setRevision(value=>value+1)}/></View>}
     {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
     {loading?<View style={s.loading}><ActivityIndicator color="#0866FF"/><Text style={s.description}>Đang tải cấu hình phí…</Text></View>:data&&<>
      <View style={[s.card,s.current]}><View style={s.currentText}><Text style={s.label}>Phí nền tảng đang áp dụng</Text><Text style={s.currentRate}>{percent(data.current.ratePercent)}</Text></View><View style={s.currentMeta}><Text style={s.body}>Cập nhật bởi {data.current.createdByName}</Text><Text style={s.meta}>{time(data.current.createdAt)} · Giờ Việt Nam</Text></View></View>
      <FeeEditor key={data.current.version} current={data.current} busy={busy} onSave={(rate,note)=>void save(rate,note)}/>
      <View style={[s.card,s.history]}><View style={s.historyHeading}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Lịch sử thay đổi</Text><Text style={s.meta}>20 phiên bản gần nhất</Text></View>
       {!mobile&&<View style={s.historyHeader}><Text style={[s.label,s.dateCell]}>Thời gian</Text><Text style={[s.label,s.rateCell]}>Tỷ lệ phí</Text><Text style={[s.label,s.actorCell]}>Người cập nhật</Text><Text style={[s.label,s.noteCell]}>Ghi chú</Text></View>}
       {data.history.map(row=><View key={row.version} style={[s.historyRow,mobile&&s.historyMobile]}><Text style={[s.body,!mobile&&s.dateCell]}>{time(row.createdAt)}</Text><Text style={[s.value,!mobile&&s.rateCell]}>{percent(row.ratePercent)}</Text><Text style={[s.body,!mobile&&s.actorCell]}>{row.createdByName}</Text><Text style={[s.meta,!mobile&&s.noteCell]}>{row.note||'Không có ghi chú'}</Text></View>)}
      </View>
     </>}
    </>}
   </ScrollView>
  </View></View>{!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="platform-fee" onNavigate={navigate} width={250}/>}</SafeAreaView>;
}

const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#F7F8FA'},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:20,gap:14,maxWidth:1280,width:'100%',alignSelf:'center',paddingBottom:36},compact:{padding:12},heading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},headingText:{flex:1,gap:4},title:{fontFamily:fonts.bold,fontSize:21,lineHeight:29,color:colors.ink},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#7C8CA3'},card:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E4E7EC',borderRadius:9,padding:16,gap:12},cardTitle:{fontFamily:fonts.semibold,fontSize:14,color:'#213A5A'},current:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16},currentText:{flexDirection:'row',alignItems:'center',gap:14},currentRate:{fontFamily:fonts.bold,fontSize:24,lineHeight:32,color:'#0866FF'},currentMeta:{gap:4},label:{fontFamily:fonts.medium,fontSize:11,lineHeight:19,color:'#657992'},body:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#354B69'},value:{fontFamily:fonts.semibold,fontSize:12,lineHeight:21,color:'#213A5A'},meta:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#8795A8'},editorRow:{flexDirection:'row',flexWrap:'wrap',gap:14,alignItems:'flex-start'},editor:{flex:2,flexBasis:380,minWidth:0,maxWidth:'100%'},field:{gap:6},rateInput:{width:140,maxWidth:'100%',height:40,borderRadius:8,borderWidth:1,borderColor:'#D8E2F1',flexDirection:'row',alignItems:'center',paddingHorizontal:12},rateText:{flex:1,minWidth:0,fontFamily:fonts.semibold,fontSize:18,color:'#213A5A',height:38,outlineWidth:0},rateSuffix:{fontFamily:fonts.medium,fontSize:14,color:'#8795A8'},invalid:{borderColor:'#C04A5B'},note:{minHeight:64,padding:10,borderRadius:8,borderWidth:1,borderColor:'#D8E2F1',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#354B69',textAlignVertical:'top'},formFooter:{borderTopWidth:1,borderTopColor:'#EDF0F4',paddingTop:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},hint:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#8795A8',flexShrink:1},preview:{flex:1,flexBasis:260,minWidth:0,maxWidth:'100%'},exampleLine:{flexDirection:'row',justifyContent:'space-between',gap:12,flexWrap:'wrap'},netLine:{borderTopWidth:1,borderTopColor:'#EDF0F4',paddingTop:12,alignItems:'center'},netValue:{fontFamily:fonts.bold,fontSize:18,color:'#213A5A'},history:{padding:0,overflow:'hidden'},historyHeading:{padding:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8},historyHeader:{flexDirection:'row',paddingVertical:10,paddingHorizontal:16,gap:16,backgroundColor:'#F5F6F8'},historyRow:{flexDirection:'row',padding:16,gap:16,borderTopWidth:1,borderTopColor:'#EDF0F4'},historyMobile:{flexDirection:'column',gap:6},dateCell:{width:150},rateCell:{width:70},actorCell:{width:150},noteCell:{flex:1,minWidth:0},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},errorBox:{padding:14,borderRadius:8,backgroundColor:'#FFF1F3',gap:12,alignItems:'flex-start'},notice:{padding:14,borderRadius:8,backgroundColor:'#EEF8F2',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#178257'},loading:{padding:32,alignItems:'center',gap:12},
});
