import {useState,type ReactNode} from 'react';
import {Platform,Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import {colors,fonts} from '../../constants/theme';
import {DriverFilePreview} from './driver-file-preview';
import {DriverDateField} from './driver-date-field';

export function Field({label,value,onChange,disabled=false,secret=false,multiline=false,date=false,placeholder,icon,required=false}:{label:string;value:string;onChange:(value:string)=>void;disabled?:boolean;secret?:boolean;multiline?:boolean;date?:boolean;placeholder?:string;icon?:ReactNode;required?:boolean}){
 const input=<TextInput accessibilityLabel={label} aria-required={required||undefined} value={value} onChangeText={onChange} editable={!disabled} secureTextEntry={secret} multiline={multiline} autoCorrect={false} autoCapitalize="none" placeholder={placeholder} placeholderTextColor="#A0A5B7" style={[s.input,multiline&&s.multiline,disabled&&s.readonly,!!icon&&s.iconInput]}/>;
 return <View style={s.field}><Text style={s.label}>{label}{required&&<Text style={{color:'#EF3852'}}> *</Text>}</Text>{date?<DriverDateField label={label} value={value} onChange={onChange} disabled={disabled} required={required}/>:icon?<View style={[s.iconWrap,disabled&&s.readonly]}>{icon}{input}</View>:input}
 </View>;
}
export function Button({label,onPress,disabled=false,secondary=false,danger=false}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean;danger?:boolean}){
 return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} accessibilityState={{disabled}} onPress={onPress} style={({pressed})=>[s.button,secondary&&s.secondary,danger&&s.danger,disabled&&s.disabled,pressed&&s.pressed]}><Text style={[s.buttonText,secondary&&s.secondaryText,danger&&{color:'#C84159'}]}>{label}</Text></Pressable>;
}
export function Section({title,description,children}:{title:string;description?:string;children:ReactNode}){
 return <View style={s.section}><Text accessibilityRole="header" style={s.sectionTitle}>{title}</Text>{description&&<Text style={s.description}>{description}</Text>}{children}</View>;
}
export function Choices({label,options,value,onChange,disabled=false,radio=false}:{label:string;options:{label:string;value:string}[];value:string;onChange:(value:string)=>void;disabled?:boolean;radio?:boolean}){
 return <View style={s.field}><Text style={s.label}>{label}</Text><View style={s.choices}>{options.map(option=><Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{checked:value===option.value,disabled}} aria-checked={value===option.value} disabled={disabled} onPress={()=>onChange(option.value)} style={[s.choice,value===option.value&&s.selected,radio&&s.radioChoice,radio&&value===option.value&&s.radioSelected,disabled&&s.disabled]}>
  {radio&&<View style={[s.radioCircle,value===option.value&&s.radioCircleSelected]}>{value===option.value&&<View style={s.radioDot}/>}</View>}
  <Text style={[s.choiceText,value===option.value&&s.selectedText,radio&&s.radioText,radio&&value===option.value&&s.radioSelectedText]}>{option.label}</Text>
 </Pressable>)}</View></View>;
}
export function Check({label,checked,onChange,disabled=false}:{label:string;checked:boolean;onChange:()=>void;disabled?:boolean}){
 return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{checked,disabled}} aria-checked={checked} disabled={disabled} onPress={onChange} style={s.checkRow}><View style={[s.checkbox,checked&&s.checked]}><Text style={s.tick}>{checked?'✓':''}</Text></View><Text style={s.checkText}>{label}</Text></Pressable>;
}
export function FileField({label,fileKey,driverId,onPick,disabled=false,readOnly=false}:{label:string;fileKey:string;driverId:string;onPick:(file:File)=>void;disabled?:boolean;readOnly?:boolean}){
 const [previewOpen,setPreviewOpen]=useState(false);
 return <View style={s.file}><View style={s.fileHeader}><Text style={s.label}>{label}</Text><Text style={[s.fileStatus,fileKey&&{color:'#15966B'}]}>{fileKey?'Đã tải file':'Chưa có file'}</Text></View>
  {!readOnly&&(Platform.OS==='web'?<input type="file" aria-label={label} accept=".jpg,.jpeg,.png,.webp,.pdf" disabled={disabled} onChange={event=>{const file=event.target.files?.[0];if(file)onPick(file);event.target.value='';}} style={{fontFamily:'inherit',fontSize:12,color:'#626B88',maxWidth:'100%'}}/>:<Text style={s.description}>Tải giấy tờ bằng trang quản trị trên trình duyệt.</Text>)}
  {!!fileKey&&Platform.OS==='web'&&<Pressable accessibilityRole="button" accessibilityLabel={'Xem '+label.toLowerCase()} onPress={()=>setPreviewOpen(true)} style={{minHeight:32,justifyContent:'center'}}><Text style={s.link}>Xem file đã lưu</Text></Pressable>}
  {previewOpen&&<DriverFilePreview key={driverId+':'+fileKey} driverId={driverId} fileKey={fileKey} label={label} onClose={()=>setPreviewOpen(false)}/>}
 </View>;
}
export const driverUi=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',gap:12},column:{flexGrow:1,flexBasis:240,minWidth:0},actions:{flexDirection:'row',flexWrap:'wrap',gap:10,alignItems:'center'},message:{padding:12,borderRadius:10,backgroundColor:'#F0EBFF',fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#5B3CB8'},error:{padding:12,borderRadius:10,backgroundColor:'#FFF0F2',fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:'#B92C48'},muted:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:colors.muted}});
const s=StyleSheet.create({
 radioChoice:{flexDirection:'row',alignItems:'center',gap:7,minHeight:34,paddingHorizontal:10,borderColor:'#D9E2EF',backgroundColor:'#FFFFFF'},radioSelected:{backgroundColor:'#EDF4FF',borderColor:'#5C94FF'},radioCircle:{width:13,height:13,borderRadius:7,borderWidth:1,borderColor:'#95A2B6',alignItems:'center',justifyContent:'center'},radioCircleSelected:{borderColor:'#0866FF'},radioDot:{width:7,height:7,borderRadius:4,backgroundColor:'#0866FF'},radioText:{fontFamily:fonts.medium,fontSize:10,color:'#42536E'},radioSelectedText:{color:'#0757FF'},
 iconWrap:{flexDirection:'row',alignItems:'center',gap:9,paddingLeft:12,borderWidth:1,borderColor:'#E2E3F0',borderRadius:9,backgroundColor:'#FFFFFF'},iconInput:{flex:1,minWidth:0,borderWidth:0,paddingLeft:0},
 field:{gap:5},label:{fontFamily:fonts.semibold,fontSize:12,lineHeight:18,color:'#3F4663'},input:{minHeight:38,paddingHorizontal:11,paddingVertical:7,borderWidth:1,borderColor:'#E2E3F0',borderRadius:9,fontFamily:fonts.regular,fontSize:13,lineHeight:20,color:'#202847',backgroundColor:'#FFFFFF'},multiline:{minHeight:240,textAlignVertical:'top',lineHeight:23},readonly:{backgroundColor:'#F4F5F9',color:'#697189'},
 button:{minHeight:38,paddingHorizontal:14,paddingVertical:8,borderRadius:9,alignItems:'center',justifyContent:'center',backgroundColor:colors.primary,borderWidth:1,borderColor:colors.primary},buttonText:{fontFamily:fonts.semibold,color:'#FFFFFF',fontSize:12,lineHeight:20},secondary:{backgroundColor:'#FFFFFF',borderColor:'#E3DDF7'},secondaryText:{color:colors.primary},danger:{backgroundColor:'#FFF3F5',borderColor:'#F7CDD6'},disabled:{opacity:0.45},pressed:{opacity:0.75},
 section:{padding:16,borderWidth:1,borderColor:colors.border,borderRadius:11,backgroundColor:'#FFFFFF',gap:12},sectionTitle:{fontFamily:fonts.bold,fontSize:15,color:colors.ink},description:{fontFamily:fonts.regular,fontSize:12,lineHeight:20,color:colors.muted},choices:{flexDirection:'row',flexWrap:'wrap',gap:8},choice:{minHeight:40,paddingHorizontal:14,justifyContent:'center',borderWidth:1,borderColor:'#E2E3EF',borderRadius:8},choiceText:{fontFamily:fonts.regular,fontSize:12,color:'#68718B'},selected:{backgroundColor:'#F0E9FF',borderColor:'#BFA6FF'},selectedText:{color:colors.primary,fontFamily:fonts.semibold},
 checkRow:{minHeight:44,flexDirection:'row',alignItems:'center',gap:9},checkbox:{width:20,height:20,borderWidth:1.5,borderColor:'#C7C9DC',borderRadius:5,alignItems:'center',justifyContent:'center'},checked:{backgroundColor:colors.primary,borderColor:colors.primary},tick:{fontSize:14,color:'#FFFFFF'},checkText:{flex:1,fontSize:12,lineHeight:20,fontFamily:fonts.medium,color:'#46506C'},file:{borderWidth:1,borderStyle:'dashed',borderColor:'#DAD7EE',borderRadius:10,padding:12,gap:8},fileHeader:{flexDirection:'row',justifyContent:'space-between',gap:8},fileStatus:{fontSize:10,fontFamily:fonts.medium,color:'#8D93AA'},link:{fontFamily:fonts.semibold,fontSize:11,color:colors.primary},error:{fontFamily:fonts.regular,fontSize:11,color:'#BD3653'},
});
