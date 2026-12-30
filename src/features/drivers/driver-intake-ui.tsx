import {Pressable,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import CloudUpload from 'lucide-react-native/icons/cloud-upload';
import {fonts} from '../../constants/theme';
import {DetailIcon} from './driver-detail-ui';
import {driverStatusColors,driverStatusLabels} from './driver-model';

export const intakeSteps=[{label:'Hồ sơ cá nhân',description:'Thông tin cơ bản của tài xế'},{label:'Phương tiện',description:'Thông tin xe sử dụng'},{label:'Giấy tờ',description:'Căn cước, bằng lái, đăng ký xe'},{label:'Ngân hàng',description:'Tài khoản thụ hưởng của tài xế'},{label:'Hợp đồng',description:'Thông tin hợp đồng & cam kết'}];

export function DriverIntakeHeader({status,busy,onClose}:{status?:number;busy:boolean;onClose:()=>void}){
 return <View style={intakeUi.header}>
  <View style={intakeUi.breadcrumb}><DetailIcon name="home" size={15} color="#71829F"/><Pressable accessibilityRole="button" onPress={onClose} disabled={busy} style={intakeUi.crumbButton}><Text style={intakeUi.crumb}>Tạo mới tài xế</Text></Pressable><DetailIcon name="right" size={13} color="#8D99AD"/><Text style={intakeUi.current}>Hồ sơ tài xế</Text></View>
  <View style={intakeUi.heading}>
   <ClipboardList size={35} color="#0866FF" aria-hidden/>
   <View style={intakeUi.headingCopy}><Text accessibilityRole="header" aria-level={1} style={intakeUi.title}>Hồ sơ tài xế</Text><Text style={intakeUi.description}>Cập nhật thông tin, phương tiện, giấy tờ và hợp đồng của tài xế.</Text></View>
   {status!==undefined&&<View style={intakeUi.badge}><CloudUpload size={15} color={driverStatusColors[status]} aria-hidden/><Text style={[intakeUi.badgeText,{color:driverStatusColors[status]}]}>{driverStatusLabels[status]}</Text></View>}
  </View>
 </View>;
}

export function DriverIntakeSteps({step,busy,onChange}:{step:number;busy:boolean;onChange:(step:number)=>void}){
 const compact=useWindowDimensions().width<700;
 return <View style={intakeUi.steps}>{intakeSteps.map((item,index)=><Pressable key={item.label} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{selected:step===index,disabled:busy}} aria-selected={step===index} disabled={busy} onPress={()=>onChange(index)} style={[intakeUi.step,compact&&{flexBasis:'45%',padding:9,gap:7},step===index&&intakeUi.selectedStep]}>
  <View style={[intakeUi.stepNumber,step===index&&intakeUi.selectedNumber]}><Text style={[intakeUi.number,step===index&&intakeUi.activeNumber]}>{index+1}</Text></View>
  <View style={intakeUi.stepCopy}><Text style={[intakeUi.stepTitle,step===index&&intakeUi.activeText]}>{item.label}</Text><Text style={[intakeUi.stepDescription,step===index&&intakeUi.activeText]}>{item.description}</Text></View>
 </Pressable>)}</View>;
}

export const intakeUi=StyleSheet.create({page:{flexGrow:1,padding:16,paddingBottom:24,gap:12,backgroundColor:'#EFF5FF'},compactPage:{padding:12,paddingBottom:24},header:{gap:9},breadcrumb:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},crumbButton:{minHeight:26,justifyContent:'center'},crumb:{fontFamily:fonts.medium,fontSize:10,color:'#61718C'},current:{fontFamily:fonts.semibold,fontSize:10,color:'#253858'},heading:{flexDirection:'row',alignItems:'center',gap:12,flexWrap:'wrap'},headingCopy:{flex:1,minWidth:170,gap:4},title:{fontFamily:fonts.bold,fontSize:22,lineHeight:28,color:'#172A50'},description:{fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#697993'},badge:{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:13,paddingVertical:8,borderWidth:1,borderColor:'#DFE7F3',borderRadius:8,backgroundColor:'#F9FBFF'},badgeText:{fontFamily:fonts.semibold,fontSize:10},steps:{flexDirection:'row',flexWrap:'wrap',gap:8,padding:8,borderWidth:1,borderColor:'#DFE9FC',borderRadius:12,backgroundColor:'#FFFFFF'},step:{flexBasis:150,flexGrow:1,flexDirection:'row',alignItems:'center',gap:9,padding:10,borderRadius:8,backgroundColor:'#F1F5FB'},selectedStep:{backgroundColor:'#0757F7'},stepNumber:{width:27,height:27,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:'#DDE4EF'},selectedNumber:{backgroundColor:'#FFFFFF'},number:{fontFamily:fonts.bold,fontSize:12,color:'#465571'},activeNumber:{color:'#0757F7'},stepCopy:{flex:1,minWidth:0,gap:3},stepTitle:{fontFamily:fonts.semibold,fontSize:11,color:'#243556'},stepDescription:{fontFamily:fonts.regular,fontSize:9,lineHeight:14,color:'#73829B'},activeText:{color:'#FFFFFF'},card:{backgroundColor:'#FFFFFF',padding:16,borderWidth:1,borderColor:'#DBE7FB',borderRadius:11,gap:13,boxShadow:'0 2px 6px #0B54C006'},cardHeading:{flexDirection:'row',gap:10,alignItems:'center'},cardTitle:{fontFamily:fonts.bold,fontSize:15,lineHeight:21,color:'#1D3157'},grid:{flexDirection:'row',flexWrap:'wrap',gap:16},column:{flexBasis:260,flexGrow:1,flexShrink:1,minWidth:0,gap:12},label:{fontFamily:fonts.semibold,fontSize:11,lineHeight:18,color:'#2D3D5B'},required:{color:'#EF3852'},footer:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12,padding:12,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#DFE9FC',borderRadius:11}});
