import {useEffect,useState} from 'react';
import {ActivityIndicator,Image,Modal,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import Landmark from 'lucide-react-native/icons/landmark';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import Check from 'lucide-react-native/icons/check';
import {fonts} from '../../constants/theme';
import {driverBankOptions,type DriverBankOption} from '../../services/admin-drivers';
import {Button,Field,Section,driverUi as ui} from './driver-controls';
import type {OfficeForm,TextFieldKey} from './driver-model';

function BankLogo({bank}:{bank:DriverBankOption}){
 const [failed,setFailed]=useState(false);
 const uri=Platform.OS==='web'?'/banks/'+bank.code.replace(/[^a-zA-Z0-9_-]/g,'_')+(bank.code==='CITIBANK'?'.jpg':'.png'):bank.logoUrl;
 return <View style={s.logo}>{failed?<Landmark size={23} color="#2465BB" aria-hidden/>:<Image accessibilityLabel={'Logo '+bank.shortName} source={{uri}} resizeMode="contain" style={s.logoImage} onError={()=>setFailed(true)}/>}</View>;
}
const searchable=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();

export function DriverBankSection({form:f,disabled,readOnly,change}:{form:OfficeForm;disabled:boolean;readOnly:boolean;change:(key:TextFieldKey,value:string)=>void}){
 const [banks,setBanks]=useState<DriverBankOption[]>([]),[loading,setLoading]=useState(!readOnly),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const [searchFocused,setSearchFocused]=useState(false);
 useEffect(()=>{
  if(readOnly)return;
  const scope=new AbortController();
  void driverBankOptions(scope.signal).then(value=>{if(!scope.signal.aborted){setBanks(value);setError('');}}).catch(failure=>{if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được danh sách ngân hàng.');}).finally(()=>{if(!scope.signal.aborted)setLoading(false);});
  return()=>scope.abort();
 },[readOnly,attempt]);
 const selected=banks.find(bank=>bank.code===f.bankCode);
 const matches=banks.filter(bank=>searchable(bank.shortName+' '+bank.name+' '+bank.code).includes(searchable(query.trim())));
 function choose(bank:DriverBankOption){change('bankCode',bank.code);change('bankName',bank.name);setOpen(false);setQuery('');}
 return <Section title="Ngân hàng thụ hưởng" description="Thông tin tài khoản nhận tiền khi tài xế yêu cầu rút tiền. Kiểm tra chính xác trước khi lưu hồ sơ.">
  <View style={s.note}><Landmark size={21} color="#0866FF" aria-hidden/><Text style={s.noteText}>Mỗi tài xế sử dụng một tài khoản thụ hưởng. Tên chủ tài khoản cần khớp với thông tin đăng ký tại ngân hàng.</Text></View>
  <View style={ui.grid}>
   <View style={ui.column}><Text style={s.label}>Ngân hàng</Text>
    {readOnly?<Field label="Ngân hàng thụ hưởng" value={f.bankName||f.bankCode||'Chưa có thông tin ngân hàng'} disabled onChange={()=>{}}/>:<Pressable accessibilityRole="button" accessibilityLabel="Chọn ngân hàng thụ hưởng" accessibilityState={{disabled:disabled||loading||!!error,expanded:open}} disabled={disabled||loading||!!error} onPress={()=>{setQuery('');setOpen(true);}} style={[s.selector,(disabled||loading||!!error)&&s.disabled]}>
     {selected?<BankLogo key={selected.code} bank={selected}/>:<View style={s.logo}><Landmark size={22} color="#6883A8" aria-hidden/></View>}
     <View style={s.bankCopy}><Text style={s.bankTitle}>{selected?.shortName||f.bankCode||'Chọn ngân hàng'}</Text><Text style={s.bankName}>{selected?.name||f.bankName||'Tìm theo tên hoặc mã ngân hàng'}</Text></View>{loading?<ActivityIndicator color="#0866FF"/>:<ChevronDown size={17} color="#6883A8" aria-hidden/>}
    </Pressable>}
    {!!error&&<View style={s.error}><Text accessibilityRole="alert" style={s.errorText}>{error}</Text><Button secondary label="Tải lại danh sách ngân hàng" onPress={()=>{setLoading(true);setError('');setAttempt(value=>value+1);}} disabled={disabled}/></View>}
   </View>
   <View style={ui.column}><Field label="Số tài khoản" placeholder="Nhập số tài khoản ngân hàng" value={f.bankAccountNumber} disabled={disabled||readOnly} onChange={value=>change('bankAccountNumber',value)}/><Text style={s.hint}>Nhập đầy đủ số tài khoản, bao gồm các số 0 ở đầu.</Text></View>
   <View style={ui.column}><Field label="Tên chủ tài khoản" placeholder="Ví dụ: NGUYEN VAN A" value={f.bankAccountHolderName} disabled={disabled||readOnly} onChange={value=>change('bankAccountHolderName',value)}/>{!readOnly&&<Pressable accessibilityRole="button" disabled={disabled||!f.fullName.trim()} onPress={()=>change('bankAccountHolderName',f.fullName.trim().toUpperCase())} style={s.useName}><Text style={s.useNameText}>Lấy tên từ hồ sơ tài xế</Text></Pressable>}</View>
  </View>
  <Text style={s.hint}>Có thể bổ sung ngân hàng sau khi tạo bản nháp. Khi nhập, cần điền đủ ngân hàng, số tài khoản và tên chủ tài khoản.</Text>
  <Modal transparent visible={open&&!disabled} animationType="fade" accessibilityLabel="Chọn ngân hàng thụ hưởng" onRequestClose={()=>setOpen(false)}>
   <View style={s.overlay}><View style={s.dialog} accessibilityViewIsModal>
    <View style={s.dialogHeader}><View style={s.bankCopy}><Text accessibilityRole="header" aria-level={2} style={s.dialogTitle}>Chọn ngân hàng</Text><Text style={s.bankName}>Tìm ngân hàng thụ hưởng của tài xế</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Đóng danh sách ngân hàng" onPress={()=>setOpen(false)} style={s.close}><X size={20} color="#536B8C" aria-hidden/></Pressable></View>
    <View style={[s.search,searchFocused&&s.searchFocused]}><Search size={17} color="#7187A4" aria-hidden/><TextInput accessibilityLabel="Tìm ngân hàng" autoFocus autoCorrect={false} placeholder="Nhập tên hoặc mã ngân hàng…" value={query} onChangeText={setQuery} onFocus={()=>setSearchFocused(true)} onBlur={()=>setSearchFocused(false)} style={s.searchInput}/></View>
    <Text accessibilityLiveRegion="polite" style={s.count}>{matches.length} ngân hàng</Text>
    <ScrollView style={s.list} keyboardShouldPersistTaps="handled">{matches.map(bank=><Pressable key={bank.code} accessibilityRole="radio" accessibilityLabel={bank.shortName+' — '+bank.name} accessibilityState={{checked:bank.code===f.bankCode}} onPress={()=>choose(bank)} style={({pressed})=>[s.option,bank.code===f.bankCode&&s.optionSelected,pressed&&s.optionPressed]}><BankLogo bank={bank}/><View style={s.bankCopy}><Text style={s.bankTitle}>{bank.shortName}</Text><Text style={s.bankName}>{bank.name}</Text></View>{bank.code===f.bankCode&&<Check size={19} color="#0866FF" aria-hidden/>}</Pressable>)}{!matches.length&&<Text style={s.empty}>Không tìm thấy ngân hàng. Thử tên hoặc mã khác.</Text>}</ScrollView>
   </View></View>
  </Modal>
 </Section>;
}

const s=StyleSheet.create({label:{fontFamily:fonts.semibold,fontSize:12,lineHeight:18,color:'#3F4663',marginBottom:5},note:{flexDirection:'row',gap:10,alignItems:'flex-start',padding:14,backgroundColor:'#F0F6FF',borderRadius:9},noteText:{flex:1,fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#456285'},selector:{minHeight:66,flexDirection:'row',alignItems:'center',gap:10,padding:10,borderWidth:1,borderColor:'#D9E4F4',borderRadius:9,backgroundColor:'#FFFFFF'},logo:{width:54,height:40,alignItems:'center',justifyContent:'center',backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E4EBF5',borderRadius:6},logoImage:{width:46,height:32},bankCopy:{flex:1,minWidth:0,gap:3},bankTitle:{fontFamily:fonts.semibold,fontSize:12,lineHeight:18,color:'#253B5B'},bankName:{fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#6A7E99'},hint:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#72819A',marginTop:5},useName:{alignSelf:'flex-start',minHeight:30,justifyContent:'center'},useNameText:{fontFamily:fonts.semibold,fontSize:10,color:'#0866FF'},disabled:{opacity:.55},error:{gap:8,marginTop:8},errorText:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#BD3653'},overlay:{flex:1,padding:16,alignItems:'center',justifyContent:'center',backgroundColor:'#0D1D3C88'},dialog:{width:'100%',maxWidth:560,maxHeight:'85%',backgroundColor:'#FFFFFF',borderRadius:12,padding:16,gap:12},dialogHeader:{flexDirection:'row',alignItems:'center',gap:12},dialogTitle:{fontFamily:fonts.bold,fontSize:17,lineHeight:25,color:'#203655'},close:{width:40,height:40,alignItems:'center',justifyContent:'center',borderRadius:8,backgroundColor:'#F0F5FC'},search:{minHeight:42,flexDirection:'row',alignItems:'center',gap:9,paddingHorizontal:12,borderWidth:1,borderColor:'#D7E3F4',borderRadius:8},searchInput:{flex:1,minWidth:0,minHeight:42,fontFamily:fonts.regular,fontSize:12,color:'#253B5B',outlineWidth:0},searchFocused:{borderColor:'#0866FF',boxShadow:'0 0 0 2px #0866FF20'},count:{fontFamily:fonts.medium,fontSize:10,color:'#72819A'},list:{flexShrink:1},option:{minHeight:68,flexDirection:'row',alignItems:'center',gap:12,padding:10,borderRadius:8,marginBottom:4},optionSelected:{backgroundColor:'#EDF4FF'},optionPressed:{backgroundColor:'#F3F7FC'},empty:{padding:24,fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#72819A',textAlign:'center'}});
