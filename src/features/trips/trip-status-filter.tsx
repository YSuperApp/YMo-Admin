import {useEffect,useRef,useState,type ComponentRef} from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Check from 'lucide-react-native/icons/check';
import {statusLabels} from '../../constants/dashboard';
import {fonts} from '../../constants/theme';
import {tripStatuses} from '../../services/admin-trips';

const options=[{value:'',label:'Tất cả trạng thái'},...Object.keys(tripStatuses).map(value=>({value,label:statusLabels[tripStatuses[value]]}))];
const statusColor=(value:string)=>value==='Completed'?'#0A9C5B':value==='Cancelled'||value==='Unmatched'?'#D3415D':value==='InProgress'?'#1265FF':value?'#E19A28':'#98A7BC';

export function TripStatusFilter({value,onChange}:{value:string;onChange:(value:string)=>void}){
 const {width,height}=useWindowDimensions(),anchor=useRef<ComponentRef<typeof View>>(null);
 const [open,setOpen]=useState(false),[position,setPosition]=useState({x:0,y:0,height:0});
 useEffect(()=>{if(!open||Platform.OS!=='web')return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setOpen(false);}};document.addEventListener('keydown',close,true);return()=>document.removeEventListener('keydown',close,true);},[open]);
 const selected=options.find(option=>option.value===value)??options[0];
 const popupWidth=Math.min(238,width-24),popupHeight=Math.min(408,height-24);
 const left=Math.max(12,Math.min(position.x,width-popupWidth-12));
 const top=position.y+position.height+8+popupHeight<=height-12?position.y+position.height+8:Math.max(12,height-popupHeight-12);
 return <View ref={anchor} collapsable={false}>
  <Pressable accessibilityRole="button" accessibilityLabel={'Lọc trạng thái: '+selected.label} aria-haspopup="dialog" accessibilityState={{expanded:open}} onPress={()=>anchor.current?.measureInWindow((x,y,_width,h)=>{setPosition({x,y,height:h});setOpen(true);})} style={({hovered})=>[s.trigger,!!value&&s.active,open&&s.focused,hovered&&s.hover]}><View style={[s.dot,{backgroundColor:statusColor(value)}]}/><Text numberOfLines={1} style={[s.value,!!value&&s.activeText]}>{selected.label}</Text><ChevronDown size={14} color="#8B9AB0" aria-hidden/></Pressable>
  <Modal transparent visible={open} animationType="fade" accessibilityLabel="Lọc trạng thái chuyến xe" onRequestClose={()=>setOpen(false)}>
   <View style={s.overlay}><Pressable accessibilityRole="button" accessibilityLabel="Đóng bộ lọc trạng thái" onPress={()=>setOpen(false)} style={StyleSheet.absoluteFill}/>
    <View accessibilityViewIsModal style={[s.popup,{left,top,width:popupWidth,maxHeight:popupHeight}]}><Text style={s.caption}>TRẠNG THÁI CHUYẾN XE</Text><ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.options}>{options.map(option=><Pressable key={option.value||'all'} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{checked:option.value===value}} aria-checked={option.value===value} onPress={()=>{onChange(option.value);setOpen(false);}} style={({hovered})=>[s.option,option.value===value&&s.selected,hovered&&s.hover]}><View style={[s.dot,{backgroundColor:statusColor(option.value)}]}/><Text style={[s.optionText,option.value===value&&s.activeText]}>{option.label}</Text>{option.value===value&&<Check size={15} color="#0866FF" aria-hidden/>}</Pressable>)}</ScrollView></View>
   </View>
  </Modal>
 </View>;
}
const s=StyleSheet.create({trigger:{width:148,height:38,paddingHorizontal:11,flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:'#DFE5F1',borderRadius:7,backgroundColor:'#FFFFFF'},active:{backgroundColor:'#F3F7FF',borderColor:'#B7D1FF'},focused:{borderColor:'#86B1FF'},hover:{backgroundColor:'#F0F6FF'},dot:{width:6,height:6,borderRadius:3},value:{flex:1,minWidth:0,fontFamily:fonts.medium,fontSize:11,color:'#637792'},activeText:{color:'#0866FF',fontFamily:fonts.semibold},overlay:{flex:1},popup:{position:'absolute',paddingTop:12,borderWidth:1,borderColor:'#E0E8F5',borderRadius:11,backgroundColor:'#FFFFFF',boxShadow:'0 12px 32px #17365E20',overflow:'hidden'},caption:{paddingHorizontal:16,paddingBottom:8,fontFamily:fonts.semibold,fontSize:9,lineHeight:16,letterSpacing:.6,color:'#97A5BA'},options:{padding:6,paddingTop:0,gap:2},option:{minHeight:36,paddingHorizontal:10,flexDirection:'row',alignItems:'center',gap:10,borderRadius:7},selected:{backgroundColor:'#EBF3FF'},optionText:{flex:1,fontFamily:fonts.medium,fontSize:11,lineHeight:18,color:'#5E7390'}});
