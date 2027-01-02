import {router} from 'expo-router';
import {useEffect,useRef,useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Plus from 'lucide-react-native/icons/plus';
import Trash2 from 'lucide-react-native/icons/trash-2';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import type {Section} from '../../constants/dashboard';
import {fonts} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {AuthApiError} from '../../services/admin-auth';
import {FARE_VEHICLES,buildFareTiers,changeFareRates,fareDraft,fareVehicleLabels,getFareRates,parseFareKm,previewFare,type FareBandDraft,type FareRateSettings,type FareTier,type FareVehicle} from '../../services/admin-fare-rates';
import {TableButton} from '../drivers/driver-table-controls';

const money=(amount:number)=>amount.toLocaleString('vi-VN')+'đ';
const km=(meters:number)=>String(meters/1000).replace('.',',');

function FareEditor({current,busy,onSave}:{current:FareRateSettings;busy:boolean;onSave:(tiers:FareTier[],note:string)=>void}){
 const [draft,setDraft]=useState(()=>fareDraft(current.tiers)),[vehicle,setVehicle]=useState<FareVehicle>('motorcycle');
 const [note,setNote]=useState(''),[distance,setDistance]=useState('10');
 const {width}=useWindowDimensions(),compact=width<700;
 const result=buildFareTiers(draft),meters=parseFareKm(distance),bands=draft[vehicle];
 const changed=current.status!=='active'||JSON.stringify(result.tiers)!==JSON.stringify(current.tiers);
 function update(index:number,field:keyof FareBandDraft,value:string){setDraft(previous=>({...previous,[vehicle]:previous[vehicle].map((row,i)=>i===index?{...row,[field]:value}:row)}));}
 function add(){setDraft(previous=>{const list=previous[vehicle],start=list.length>1?parseFareKm(list[list.length-2].toKm)??0:0;return {...previous,[vehicle]:[...list.slice(0,-1),{...list[list.length-1],toKm:km(Math.min(10000000,start+5000))},{toKm:'',price:list[list.length-1].price}]};});}
 function remove(index:number){setDraft(previous=>({...previous,[vehicle]:previous[vehicle].filter((_,i)=>i!==index)}));}
 return <View style={s.columns}>
  <View style={[s.card,s.editor]}>
   <View style={s.cardHeading}><View style={s.flex}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Bậc giá theo quãng đường</Text><Text style={s.description}>Giá tính lũy tiến cho từng khoảng km.</Text></View><View style={s.unit}><Text style={s.unitText}>VND / km</Text></View></View>
   <View accessibilityRole="tablist" accessibilityLabel="Loại xe" style={s.tabs}>{FARE_VEHICLES.map(item=><Pressable key={item} accessibilityRole="tab" accessibilityLabel={fareVehicleLabels[item]} accessibilityState={{selected:item===vehicle}} onPress={()=>setVehicle(item)} style={[s.tab,item===vehicle&&s.tabActive]}><Text style={[s.tabLabel,item===vehicle&&s.tabLabelActive]}>{fareVehicleLabels[item]}</Text><Text style={s.tabMeta}>{draft[item].length} bậc giá</Text></Pressable>)}</View>
   <View style={s.bands}>{bands.map((band,index)=>{
    const from=index===0?0:parseFareKm(bands[index-1].toKm),last=index===bands.length-1;
    return <View key={vehicle+index} style={s.band}>
     <View style={s.bandHeading}><Text style={s.bandTitle}>Bậc {index+1}</Text><TableButton iconOnly icon={Trash2} label={`Xóa bậc ${index+1} ${fareVehicleLabels[vehicle]}`} disabled={busy||bands.length===1} onPress={()=>remove(index)}/></View>
     <View style={s.fields}>
      <View style={s.field}><Text style={s.label}>Từ km</Text><View style={s.readonly}><Text style={s.readonlyText}>{from===null?'—':km(from)}</Text></View></View>
      <View style={s.field}><Text style={s.label}>Đến km</Text>{last?<View style={s.readonly}><Text style={s.readonlyText}>Không giới hạn</Text></View>:<TextInput accessibilityLabel={`${fareVehicleLabels[vehicle]} đến km bậc ${index+1}`} value={band.toKm} onChangeText={value=>update(index,'toKm',value)} editable={!busy} keyboardType="decimal-pad" maxLength={10} style={s.input}/>}</View>
      <View style={s.field}><Text style={s.label}>Đơn giá (đ/km)</Text><TextInput accessibilityLabel={`${fareVehicleLabels[vehicle]} đơn giá bậc ${index+1}`} value={band.price} onChangeText={value=>update(index,'price',value)} editable={!busy} keyboardType="number-pad" maxLength={9} style={s.input}/></View>
     </View>
    </View>;
   })}</View>
   <View style={s.addRow}><TableButton icon={Plus} label="Thêm bậc giá" disabled={busy||bands.length>=12} onPress={add}/><Text style={s.meta}>Tối đa 12 bậc / loại xe</Text></View>
   {!!result.error&&<Text accessibilityRole="alert" style={s.error}>{result.error}</Text>}
   <View style={s.noteField}><Text style={s.label}>Ghi chú thay đổi</Text><TextInput accessibilityLabel="Ghi chú thay đổi bảng giá" placeholder="Lý do cập nhật (không bắt buộc)" placeholderTextColor="#98A4B5" value={note} onChangeText={setNote} maxLength={500} editable={!busy} multiline style={[s.input,s.note]}/><Text style={s.meta}>{note.length}/500 ký tự</Text></View>
   <View style={[s.footer,compact&&s.footerCompact]}><Text style={s.hint}>Lưu đồng thời bảng giá của cả 3 loại xe.</Text><View style={s.buttons}><TableButton label="Hoàn tác" disabled={busy||!changed} onPress={()=>{setDraft(fareDraft(current.tiers));setNote('');}}/><TableButton primary label={busy?'Đang lưu…':'Lưu bảng giá'} disabled={busy||!!result.error||!changed} onPress={()=>{if(!result.error)onSave(result.tiers,note.trim());}}/></View></View>
  </View>
  <View style={[s.card,s.preview]}>
   <Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Tính thử cước chuyến</Text><Text style={s.description}>Xem trước giá theo bảng đang chỉnh sửa.</Text>
   <View style={s.noteField}><Text style={s.label}>Quãng đường (km)</Text><TextInput accessibilityLabel="Quãng đường tính thử" value={distance} onChangeText={setDistance} maxLength={10} keyboardType="decimal-pad" style={s.input}/></View>
   {FARE_VEHICLES.map(item=><View key={item} style={s.previewRow}><Text style={s.body}>{fareVehicleLabels[item]}</Text><Text testID={'fare-preview-'+item} style={s.price}>{!result.error&&meters!==null?money(previewFare(result.tiers,item,meters)):'—'}</Text></View>)}
   <View style={s.info}><Text style={s.infoTitle}>Cách áp dụng bảng giá</Text><Text style={s.infoText}>• Tính lũy tiến từng khoảng km.{"\n"}• Quãng đường tính cước tối thiểu 2 km.{"\n"}• Giá mới áp dụng cho báo giá được cấp sau khi lưu.{"\n"}• Báo giá còn hạn và chuyến đã đặt giữ nguyên cước đã chốt.</Text></View>
  </View>
 </View>;
}

export function FareRatesWorkspace(){
 const {session}=useAuth(),user=session?.user,allowed=!!user?.isSuperAdmin;
 const {width}=useWindowDimensions(),desktop=width>=1024,compact=width<700;
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[revision,setRevision]=useState(0);
 const [data,setData]=useState<FareRateSettings|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[conflict,setConflict]=useState(false);
 const saving=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useEffect(()=>{
  if(!allowed)return;const scope=new AbortController();
  const timer=setTimeout(()=>{setLoading(true);setError('');setConflict(false);void getFareRates(scope.signal).then(value=>{if(!scope.signal.aborted)setData(value);}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được bảng giá.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});},0);
  return()=>{clearTimeout(timer);scope.abort();};
 },[allowed,revision]);
 function navigate(section:Section){setDrawer(false);if(section==='fare-rates')return;const routes={trips:'/trips',drivers:'/drivers','driver-registration':'/driver-registration',consultation:'/consultation','platform-fee':'/platform-fee',withdrawals:'/withdrawals',finance:'/finance','system-wallet':'/system-wallet',support:'/support',complaints:'/complaints'} as const;if(section in routes){router.push(routes[section as keyof typeof routes]);return;}router.push({pathname:'/dashboard',params:{section}});}
 async function save(tiers:FareTier[],note:string){
  if(!data||saving.current)return;saving.current=true;setBusy(true);setError('');setNotice('');setConflict(false);
  try{const next=await changeFareRates(data.version,tiers,note);if(mounted.current){setData(next);setNotice('Đã lưu bảng giá. Báo giá mới sẽ áp dụng mức cước vừa cập nhật.');}}
  catch(failure){if(mounted.current){setError(failure instanceof Error?failure.message:'Chưa lưu được bảng giá.');setConflict(failure instanceof AuthApiError&&failure.status===409);}}
  finally{saving.current=false;if(mounted.current)setBusy(false);}
 }
 if(!user)return null;
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active="fare-rates" onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onAccount={()=>router.push({pathname:'/dashboard',params:{section:'account'}})}/>
   <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,compact&&s.compact]}>
    <View style={s.heading}><View style={s.flex}><Text style={s.breadcrumb}>Hệ thống / Bảng giá cước</Text><Text accessibilityRole="header" aria-level={1} style={s.title}>Giá cước theo km</Text><Text style={s.description}>Quản lý giá chuyến đi cho từng loại xe và khoảng cách.</Text></View>{allowed&&<TableButton label="Tải lại" disabled={loading||busy} onPress={()=>{setNotice('');setRevision(value=>value+1);}}/>}</View>
    {!allowed?<View style={s.card}><Text style={s.error}>Chỉ quản trị viên cấp cao được quản lý bảng giá cước.</Text></View>:<>
     {!!error&&<View accessibilityRole="alert" style={s.errorBox}><Text style={s.error}>{error}</Text><TableButton label={conflict?'Tải lại bảng giá':'Thử lại'} disabled={busy||loading} onPress={()=>setRevision(value=>value+1)}/></View>}
     {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
     {loading?<View style={s.loading}><ActivityIndicator color="#0866FF"/><Text style={s.description}>Đang tải bảng giá…</Text></View>:data&&<>
      <View style={s.statusBar}><View style={s.statusCopy}><View style={[s.dot,data.status!=='active'&&s.warningDot]}/><Text style={s.body}>{data.status==='active'?'Bảng giá đang áp dụng':'Bảng giá cần được cấu hình'}</Text></View><Text style={s.meta}>{data.updatedAt?'Cập nhật '+new Date(data.updatedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Chưa có lần cập nhật'}</Text></View>
      {data.status!=='active'&&<Text style={s.warning}>{data.status==='missing'?'Chưa có bảng giá trong cơ sở dữ liệu.':'Bảng giá hiện tại chưa hợp lệ.'} Các mức dưới đây là giá đề xuất; kiểm tra và lưu để áp dụng.</Text>}
      <FareEditor key={data.version} current={data} busy={busy} onSave={(tiers,note)=>void save(tiers,note)}/>
     </>}
    </>}
   </ScrollView>
  </View></View>{!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active="fare-rates" onNavigate={navigate} width={250}/>}</SafeAreaView>;
}

const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:'#F7F8FA'},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:18,gap:12,maxWidth:1400,width:'100%',alignSelf:'center',paddingBottom:28},compact:{padding:10},flex:{flex:1,minWidth:0,gap:3},heading:{flexDirection:'row',alignItems:'center',gap:10},breadcrumb:{fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#8795A8',marginBottom:2},title:{fontFamily:fonts.bold,fontSize:22,lineHeight:30,color:'#172C4C'},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#7C8CA3'},
 card:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E4E7EC',borderRadius:8,padding:14,gap:12},cardTitle:{fontFamily:fonts.semibold,fontSize:14,lineHeight:21,color:'#213A5A'},cardHeading:{flexDirection:'row',alignItems:'center',gap:10},columns:{flexDirection:'row',flexWrap:'wrap',gap:12,alignItems:'flex-start'},editor:{flex:2,flexBasis:520,minWidth:0,maxWidth:'100%'},preview:{flex:1,flexBasis:260,minWidth:0,maxWidth:'100%'},unit:{paddingVertical:4,paddingHorizontal:8,borderRadius:5,backgroundColor:'#F1F5FB'},unitText:{fontFamily:fonts.medium,fontSize:10,color:'#657992'},
 tabs:{flexDirection:'row',gap:6},tab:{flex:1,minWidth:0,paddingVertical:8,paddingHorizontal:8,borderWidth:1,borderColor:'#E4E9F1',borderRadius:6,gap:2},tabActive:{backgroundColor:'#EEF5FF',borderColor:'#0866FF'},tabLabel:{fontFamily:fonts.semibold,fontSize:12,lineHeight:18,color:'#526882'},tabLabelActive:{color:'#0866FF'},tabMeta:{fontFamily:fonts.regular,fontSize:10,lineHeight:15,color:'#8795A8'},bands:{gap:8},band:{padding:10,borderWidth:1,borderColor:'#EDF0F4',borderRadius:6,gap:6},bandHeading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},bandTitle:{fontFamily:fonts.semibold,fontSize:11,lineHeight:18,color:'#354B69'},fields:{flexDirection:'row',flexWrap:'wrap',gap:8},field:{flex:1,flexBasis:96,minWidth:0,gap:4},label:{fontFamily:fonts.medium,fontSize:11,lineHeight:16,color:'#657992'},input:{height:32,paddingHorizontal:8,borderWidth:1,borderColor:'#D8E2F1',borderRadius:6,fontFamily:fonts.medium,fontSize:12,color:'#213A5A',minWidth:0},readonly:{height:32,paddingHorizontal:8,justifyContent:'center',backgroundColor:'#F5F7FA',borderRadius:6},readonlyText:{fontFamily:fonts.regular,fontSize:11,color:'#657992'},noteField:{gap:4},note:{height:56,paddingVertical:8,textAlignVertical:'top',lineHeight:19},addRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'},footer:{borderTopWidth:1,borderTopColor:'#EDF0F4',paddingTop:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'},footerCompact:{alignItems:'stretch'},buttons:{flexDirection:'row',gap:6,flexWrap:'wrap'},hint:{fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#8795A8',flexShrink:1},
 body:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#354B69'},meta:{fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#8795A8'},previewRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#EDF0F4'},price:{fontFamily:fonts.bold,fontSize:16,lineHeight:24,color:'#0866FF'},info:{padding:10,borderRadius:6,backgroundColor:'#F4F8FF',gap:6},infoTitle:{fontFamily:fonts.semibold,fontSize:11,lineHeight:18,color:'#354B69'},infoText:{fontFamily:fonts.regular,fontSize:10,lineHeight:20,color:'#657992'},statusBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6},statusCopy:{flexDirection:'row',alignItems:'center',gap:6},dot:{width:6,height:6,borderRadius:3,backgroundColor:'#178257'},warningDot:{backgroundColor:'#C28A22'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#BA3751'},errorBox:{padding:12,borderRadius:8,backgroundColor:'#FFF1F3',gap:10,alignItems:'flex-start'},notice:{padding:12,borderRadius:8,backgroundColor:'#EEF8F2',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#178257'},warning:{padding:12,borderRadius:8,backgroundColor:'#FFF7E8',fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#906513'},loading:{padding:24,alignItems:'center',gap:10},
});
