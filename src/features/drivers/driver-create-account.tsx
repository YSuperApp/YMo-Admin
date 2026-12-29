import {useState} from 'react';
import {ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,useWindowDimensions,View} from 'react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import House from 'lucide-react-native/icons/house';
import Info from 'lucide-react-native/icons/info';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import Mail from 'lucide-react-native/icons/mail';
import Plus from 'lucide-react-native/icons/plus';
import UserRound from 'lucide-react-native/icons/user-round';
import UserRoundPlus from 'lucide-react-native/icons/user-round-plus';
import {fonts} from '../../constants/theme';

type Props={fullName:string;email:string;password:string;confirmPassword:string;busy:boolean;canRegister:boolean;error:string;onName:(value:string)=>void;onEmail:(value:string)=>void;onPassword:(value:string)=>void;onConfirmPassword:(value:string)=>void;onCancel:()=>void;onSubmit:()=>void};
const blue='#0757FF';
const icons={name:UserRound,email:Mail,password:LockKeyhole};

function AccountField({label,value,onChange,kind,placeholder,busy,onSubmit}:{label:string;value:string;onChange:(value:string)=>void;kind:keyof typeof icons;placeholder:string;busy:boolean;onSubmit:()=>void}){
 const [visible,setVisible]=useState(false),[focused,setFocused]=useState(false);
 const Icon=icons[kind],password=kind==='password';
 return <View style={s.field}>
  <Text style={s.label}>{label}<Text style={s.required}> *</Text></Text>
  <View style={[s.inputWrap,focused&&s.focused,busy&&s.disabled]}>
   <Icon size={19} color="#606A85" aria-hidden/>
   <TextInput accessibilityLabel={label} aria-required value={value} onChangeText={onChange} editable={!busy} secureTextEntry={password&&!visible} autoCapitalize="none" autoCorrect={false} autoComplete={password?'new-password':kind==='email'?'username':'name'} keyboardType={kind==='email'?'email-address':'default'} placeholder={placeholder} placeholderTextColor="#858DA1" onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} onSubmitEditing={onSubmit} style={s.input}/>
   {password&&<Pressable accessibilityRole="button" accessibilityLabel={`${visible?'Ẩn':'Hiện'} ${label.toLowerCase()}`} accessibilityState={{disabled:busy}} disabled={busy} onPress={()=>setVisible(previous=>!previous)} style={s.eye}>{visible?<Eye size={19} color="#606A85" aria-hidden/>:<EyeOff size={19} color="#606A85" aria-hidden/>}</Pressable>}
  </View>
 </View>;
}

export function DriverCreateAccount({fullName,email,password,confirmPassword,busy,canRegister,error,onName,onEmail,onPassword,onConfirmPassword,onCancel,onSubmit}:Props){
 const compact=useWindowDimensions().width<700;
 function submit(){if(!busy&&canRegister)onSubmit();}
 return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page,compact&&s.compact]}>
  <View style={s.container}>
   <View style={s.breadcrumb}>
    <House size={16} color="#5287DC" aria-hidden/>
    <ChevronRight size={14} color="#8B99B0" aria-hidden/>
    <Pressable accessibilityRole="button" disabled={busy} onPress={onCancel} style={s.back}><Text style={s.crumbText}>Tạo mới tài xế</Text></Pressable>
    <ChevronRight size={14} color="#8B99B0" aria-hidden/>
    <Text style={s.currentCrumb}>Tạo tài khoản tài xế</Text>
   </View>
   <View style={s.heading}>
    <UserRoundPlus size={39} color={blue} aria-hidden/>
    <View style={s.headingCopy}><Text accessibilityRole="header" aria-level={1} style={[s.title,compact&&s.smallTitle]}>Tạo tài khoản tài xế</Text><Text style={s.description}>Tạo tài khoản đăng nhập cho tài xế. Sau khi tạo, nhân viên tiếp tục hoàn thiện hồ sơ, giấy tờ, phương tiện và hợp đồng.</Text></View>
   </View>
   <View style={[s.card,compact&&s.compactCard]}>
    <View style={s.cardHeading}>
     <View style={s.lockBadge}><LockKeyhole size={25} color="#633BEE" aria-hidden/></View>
     <View style={s.headingCopy}><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Thông tin tài khoản</Text><Text style={s.description}>Nhập thông tin đăng nhập để bắt đầu tạo hồ sơ tài xế.</Text></View>
    </View>
    {!!error&&<Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    <View style={[s.grid,compact&&s.stack]}>
     <AccountField label="Họ và tên" kind="name" value={fullName} onChange={onName} placeholder="Nhập họ và tên tài xế" busy={busy} onSubmit={submit}/>
     <AccountField label="Email đăng nhập" kind="email" value={email} onChange={onEmail} placeholder="Nhập email (ví dụ: driver@ymo.vn)" busy={busy} onSubmit={submit}/>
    </View>
    <View style={[s.grid,compact&&s.stack]}>
     <AccountField label="Mật khẩu" kind="password" value={password} onChange={onPassword} placeholder="Nhập mật khẩu (tối thiểu 12 ký tự)" busy={busy} onSubmit={submit}/>
     <AccountField label="Nhập lại mật khẩu" kind="password" value={confirmPassword} onChange={onConfirmPassword} placeholder="Nhập lại mật khẩu" busy={busy} onSubmit={submit}/>
    </View>
    <View style={s.hint}><Info size={16} color={blue} aria-hidden/><Text style={s.hintText}>Mật khẩu tối thiểu 12 ký tự, tối đa 72 byte UTF-8.</Text></View>
    <View style={s.footer}>
     <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{disabled:busy}} onPress={onCancel} style={({pressed})=>[s.button,s.cancel,busy&&s.disabled,pressed&&s.pressed]}><Text style={s.cancelText}>Hủy</Text></Pressable>
     <Pressable accessibilityRole="button" disabled={busy||!canRegister} accessibilityState={{disabled:busy||!canRegister,busy}} onPress={submit} style={({pressed})=>[s.button,s.primary,(busy||!canRegister)&&s.disabled,pressed&&s.pressed]}>{busy?<ActivityIndicator color="#FFFFFF" size="small"/>:<Plus size={18} color="#FFFFFF" aria-hidden/>}<Text style={s.primaryText}>{busy?'Đang tạo…':'Tạo tài khoản'}</Text></Pressable>
    </View>
   </View>
  </View>
 </ScrollView>;
}

const s=StyleSheet.create({page:{flexGrow:1,padding:24,paddingBottom:40,backgroundColor:'#EFF5FF'},compact:{padding:14,paddingBottom:28},container:{width:'100%',maxWidth:1200,alignSelf:'center',gap:24},breadcrumb:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},back:{minHeight:30,justifyContent:'center'},crumbText:{fontFamily:fonts.medium,fontSize:11,color:'#53627D'},currentCrumb:{fontFamily:fonts.semibold,fontSize:11,color:'#1545A9'},heading:{flexDirection:'row',gap:15,alignItems:'flex-start'},headingCopy:{flex:1,minWidth:0,gap:5},title:{fontFamily:fonts.bold,fontSize:25,lineHeight:32,color:'#13244B'},smallTitle:{fontSize:22,lineHeight:29},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#63718D'},card:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#D7E4FF',borderRadius:14,padding:20,gap:20,boxShadow:'0 4px 12px #1352B308'},compactCard:{padding:16},cardHeading:{flexDirection:'row',alignItems:'center',gap:13},lockBadge:{width:40,height:40,borderRadius:11,backgroundColor:'#EEE9FF',alignItems:'center',justifyContent:'center'},cardTitle:{fontFamily:fonts.bold,fontSize:17,lineHeight:23,color:'#15264D'},grid:{flexDirection:'row',gap:28},stack:{flexDirection:'column',gap:20},field:{flex:1,minWidth:0,gap:7},label:{fontFamily:fonts.semibold,fontSize:12,color:'#21314F',lineHeight:18},required:{color:'#F13850'},inputWrap:{flexDirection:'row',alignItems:'center',gap:10,minHeight:42,borderWidth:1,borderColor:'#D4DAE8',borderRadius:10,paddingLeft:12,paddingRight:4,backgroundColor:'#FFFFFF'},focused:{borderColor:blue,boxShadow:'0 0 0 2px #0757FF14'},input:{flex:1,minWidth:0,paddingVertical:10,fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#243454',outlineWidth:0},eye:{minWidth:36,minHeight:38,alignItems:'center',justifyContent:'center'},hint:{alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:7,borderRadius:9,backgroundColor:'#EAF2FF',paddingHorizontal:11,paddingVertical:10,maxWidth:'100%'},hintText:{flexShrink:1,fontFamily:fonts.medium,fontSize:11,lineHeight:18,color:'#2857A8'},footer:{borderTopWidth:1,borderTopColor:'#E6ECF7',paddingTop:14,flexDirection:'row',justifyContent:'flex-end',flexWrap:'wrap',gap:12},button:{minHeight:42,borderRadius:9,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},cancel:{minWidth:96,borderWidth:1,borderColor:'#D4DAE8',backgroundColor:'#FFFFFF'},cancelText:{fontFamily:fonts.semibold,fontSize:12,color:'#273651'},primary:{minWidth:148,backgroundColor:blue,borderWidth:1,borderColor:blue},primaryText:{fontFamily:fonts.semibold,fontSize:12,color:'#FFFFFF'},disabled:{opacity:.5},pressed:{opacity:.8},error:{backgroundColor:'#FFF0F3',padding:12,borderRadius:8,fontFamily:fonts.regular,fontSize:12,lineHeight:19,color:'#BE3150'}});
