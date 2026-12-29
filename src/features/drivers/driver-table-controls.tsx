import {useEffect,useState,type ComponentType} from 'react';
import {Image,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import Check from 'lucide-react-native/icons/check';
import Ban from 'lucide-react-native/icons/ban';
import Pause from 'lucide-react-native/icons/pause';
import {fonts} from '../../constants/theme';
import {officeFile,type DriverListItem} from '../../services/admin-drivers';
import {driverStatusLabels} from './driver-model';
import {Choices} from './driver-controls';

export const tableBlue='#0866FF';
export function TableSelect({label,value,options,onChange,compact=false,disabled=false}:{label:string;value:string;options:{value:string;label:string}[];onChange:(value:string)=>void;compact?:boolean;disabled?:boolean}){
 return <View style={[s.selectField,compact&&{flexGrow:0,flexBasis:'auto'}]}>{!compact&&<Text style={s.selectLabel}>{label}</Text>}{Platform.OS==='web'?<select aria-label={label} value={value} disabled={disabled} onChange={event=>onChange(event.target.value)} style={{fontFamily:'inherit',fontSize:12,color:'#243358',height:38,border:'1px solid #DFE5F1',borderRadius:7,backgroundColor:disabled?'#F3F6FB':'#FFFFFF',padding:'0 28px 0 10px',minWidth:compact?64:130,width:'100%',cursor:disabled?'default':'pointer',boxSizing:'border-box'}}>{options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select>:<Choices label={label} value={value} options={options} onChange={onChange} disabled={disabled}/>}</View>;
}
type Glyph=ComponentType<{size?:number;color?:string;strokeWidth?:number}>;
export function TableButton({label,onPress,icon:Icon,primary=false,disabled=false,iconOnly=false}:{label:string;onPress:()=>void;icon?:Glyph;primary?:boolean;disabled?:boolean;iconOnly?:boolean}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({hovered,pressed})=>[s.button,primary&&s.primary,iconOnly&&s.iconOnly,hovered&&!primary&&{backgroundColor:'#F0F6FF'},(pressed||disabled)&&{opacity:disabled?0.45:0.75}]}>
  {Icon&&<Icon size={iconOnly?16:15} color={primary?'#FFFFFF':tableBlue} strokeWidth={2}/>}
  {!iconOnly&&<Text style={[s.buttonText,primary&&{color:'#FFFFFF'}]}>{label}</Text>}
 </Pressable>;
}
export function TableCheckbox({label,checked,onChange}:{label:string;checked:boolean|'mixed';onChange:()=>void}){
 return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{checked}} aria-checked={checked} onPress={onChange} style={s.checkTarget}><View style={[s.checkBox,checked!==false&&{backgroundColor:tableBlue,borderColor:tableBlue}]}>{checked===true?<Check size={12} color="#FFFFFF"/>:checked==='mixed'?<View style={{width:8,height:2,backgroundColor:'#FFFFFF'}}/>:null}</View></Pressable>;
}
export function DriverTableAvatar({driver}:{driver:DriverListItem}){
 const [uri,setUri]=useState('');
 useEffect(()=>{if(Platform.OS!=='web'||!driver.avatarUrl?.startsWith(`drivers/${driver.id}/`))return;let active=true,objectUrl='';void officeFile(driver.id,driver.avatarUrl).then(blob=>{if(active&&blob.type.startsWith('image/')){objectUrl=URL.createObjectURL(blob);setUri(objectUrl);}}).catch(()=>{});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[driver.id,driver.avatarUrl]);
 return uri?<Image accessibilityLabel={`Ảnh ${driver.fullName||'tài xế'}`} source={{uri}} style={s.avatar}/>:<View style={[s.avatar,s.fallback]}><Text style={s.initial}>{(driver.fullName||driver.username).trim().split(/\s+/).slice(-2).map(part=>part.charAt(0)).join('').toUpperCase()}</Text></View>;
}
export function DriverAccountBadge({status}:{status:number}){
 const color=status===3?'#078D2C':status===5?'#AE5900':'#E72346',backgroundColor=status===3?'#DDF9E5':status===5?'#FFF1D3':'#FFE7EC';
 return <View style={[s.badge,{backgroundColor}]}>{status===3?<View style={[s.dot,{backgroundColor:color}]}/>:status===5?<Pause size={12} color={color}/>:<Ban size={12} color={color}/>}<Text numberOfLines={1} style={[s.badgeText,{color}]}>{driverStatusLabels[status]||'Chưa xác định'}</Text></View>;
}
const s=StyleSheet.create({selectField:{gap:5,flexGrow:1,flexBasis:140,minWidth:0},selectLabel:{fontFamily:fonts.semibold,fontSize:10,color:'#29375B'},button:{minHeight:36,paddingHorizontal:11,borderWidth:1,borderColor:'#DFE7F4',borderRadius:7,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5,backgroundColor:'#FFFFFF'},primary:{backgroundColor:tableBlue,borderColor:tableBlue},buttonText:{fontFamily:fonts.semibold,fontSize:11,color:tableBlue},iconOnly:{minHeight:32,width:32,paddingHorizontal:0},checkTarget:{minHeight:36,minWidth:30,alignItems:'center',justifyContent:'center'},checkBox:{width:14,height:14,borderRadius:3,borderWidth:1,borderColor:'#A9B7D0',alignItems:'center',justifyContent:'center'},avatar:{width:36,height:36,borderRadius:18,flexShrink:0},fallback:{backgroundColor:'#E5F0FF',alignItems:'center',justifyContent:'center'},initial:{fontFamily:fonts.bold,fontSize:12,color:'#2063AE'},badge:{flexDirection:'row',alignItems:'center',alignSelf:'flex-start',gap:5,paddingHorizontal:8,paddingVertical:5,borderRadius:20},badgeText:{fontFamily:fonts.semibold,fontSize:10},dot:{height:7,width:7,borderRadius:4}});
