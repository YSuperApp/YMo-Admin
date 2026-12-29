import {useEffect,useRef,useState,type ComponentRef} from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import {fonts} from '../../constants/theme';
import {calendarDays,dateLabel,parseDate,shiftMonth} from './driver-date-model';

export function DriverDateField({label,value,onChange,disabled=false,required=false}:{label:string;value:string;onChange:(value:string)=>void;disabled?:boolean;required?:boolean}){
 const {width,height}=useWindowDimensions(),anchor=useRef<ComponentRef<typeof View>>(null);
 const [open,setOpen]=useState(false),[cursor,setCursor]=useState({year:2000,month:0}),[mode,setMode]=useState<'days'|'months'|'years'>('days'),[position,setPosition]=useState({x:0,y:0,height:0}),[today,setToday]=useState('');
 useEffect(()=>{if(!open||Platform.OS!=='web')return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setOpen(false);}};document.addEventListener('keydown',close,true);return()=>document.removeEventListener('keydown',close,true);},[open]);
 const popupWidth=Math.min(300,width-24),yearStart=Math.floor((cursor.year-1)/12)*12+1;
 const left=Math.max(12,Math.min(position.x,width-popupWidth-12)),popupHeight=Math.min(372,height-24);
 const top=position.y+position.height+8+popupHeight<=height-12?position.y+position.height+8:Math.max(12,Math.min(position.y-popupHeight-8,height-popupHeight-12));
 function show(){if(disabled)return;const now=new Date(),iso=`${String(now.getFullYear()).padStart(4,'0')}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;const date=parseDate(value)||parseDate(iso)!;setToday(iso);setCursor({year:date.year,month:date.month});setMode('days');anchor.current?.measureInWindow((x,y,_width,h)=>{setPosition({x,y,height:h});setOpen(true);});}
 function choose(iso:string){onChange(iso);setOpen(false);}
 function move(delta:number){setCursor(previous=>mode==='days'?shiftMonth(previous.year,previous.month,delta):{...previous,year:Math.max(1,Math.min(9999,previous.year+delta*(mode==='years'?12:1)))});}
 return <View ref={anchor} collapsable={false}>
  <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${dateLabel(value)||'dd/mm/yyyy'}`} accessibilityHint="Mở lịch chọn ngày" aria-haspopup="dialog" accessibilityState={{disabled,expanded:open}} disabled={disabled} onPress={show} style={({hovered})=>[s.trigger,disabled&&s.disabled,hovered&&!disabled&&s.hover,open&&s.focused]}><Text style={[s.value,!value&&s.placeholder]}>{dateLabel(value)||'dd/mm/yyyy'}</Text><CalendarDays size={17} color="#64748F" aria-hidden/></Pressable>
  <Modal transparent visible={open&&!disabled} animationType="fade" accessibilityLabel={`Chọn ${label.toLowerCase()}`} onRequestClose={()=>setOpen(false)}>
   <View style={s.overlay}>
    <View aria-hidden style={StyleSheet.absoluteFill} onStartShouldSetResponder={()=>true} onResponderRelease={()=>setOpen(false)}/>
    <View style={[s.popup,{left,top,width:popupWidth,maxHeight:height-24}]}>
     <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
      <Text style={s.caption}>{label}{required?' *':''}</Text>
      <View style={s.header}>
       <Pressable accessibilityRole="button" accessibilityLabel="Lùi lịch" onPress={()=>move(-1)} style={s.arrow}><ChevronLeft size={18} color="#415777" aria-hidden/></Pressable>
       <View style={s.heading}>
        <Pressable accessibilityRole="button" accessibilityLabel="Chọn tháng" onPress={()=>setMode(mode==='months'?'days':'months')} style={s.headingButton}><Text style={s.headingText}>Tháng {cursor.month+1}</Text><ChevronDown size={12} color="#657996" aria-hidden/></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Chọn năm" onPress={()=>setMode(mode==='years'?'days':'years')} style={s.headingButton}><Text style={s.headingText}>{mode==='years'?`${yearStart}–${Math.min(9999,yearStart+11)}`:cursor.year}</Text><ChevronDown size={12} color="#657996" aria-hidden/></Pressable>
       </View>
       <Pressable accessibilityRole="button" accessibilityLabel="Tiến lịch" onPress={()=>move(1)} style={s.arrow}><ChevronRight size={18} color="#415777" aria-hidden/></Pressable>
      </View>
      {mode==='days'?<>
       <View style={s.week}>{['T2','T3','T4','T5','T6','T7','CN'].map(day=><Text key={day} style={s.weekday}>{day}</Text>)}</View>
       <View style={s.grid}>{calendarDays(cursor.year,cursor.month).map(day=><View key={day.iso} style={s.dayCell}><Pressable accessibilityRole="button" accessibilityLabel={dateLabel(day.iso)||day.iso} accessibilityState={{selected:day.iso===value,disabled:!day.valid}} disabled={!day.valid} onPress={()=>choose(day.iso)} style={({hovered})=>[s.day,day.iso===today&&s.today,hovered&&s.hover,day.iso===value&&s.selected]}><Text style={[s.dayText,!day.current&&s.outside,day.iso===value&&s.selectedText]}>{day.day}</Text></Pressable></View>)}</View>
      </>:<View style={s.pickerGrid}>{Array.from({length:12},(_,index)=>mode==='months'?index:yearStart+index).filter(item=>item<=9999).map(item=><Pressable key={item} accessibilityRole="button" accessibilityLabel={mode==='months'?`Tháng ${item+1}`:`Năm ${item}`} onPress={()=>{setCursor(previous=>mode==='months'?{...previous,month:item}:{...previous,year:item});setMode('days');}} style={[s.pickerCell,(mode==='months'?item===cursor.month:item===cursor.year)&&s.hover]}><Text style={s.headingText}>{mode==='months'?`Tháng ${item+1}`:item}</Text></Pressable>)}</View>}
      <View style={s.footer}><Pressable accessibilityRole="button" onPress={()=>choose('')} style={s.footerButton}><Text style={s.clear}>Xóa ngày</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>choose(today)} style={s.footerButton}><Text style={s.footerText}>Hôm nay</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>setOpen(false)} style={s.footerButton}><Text style={s.clear}>Đóng</Text></Pressable></View>
     </ScrollView>
    </View>
   </View>
  </Modal>
 </View>;
}

const s=StyleSheet.create({trigger:{minHeight:38,paddingHorizontal:11,borderWidth:1,borderColor:'#DCE3EF',borderRadius:8,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,backgroundColor:'#FFFFFF'},value:{fontFamily:fonts.regular,fontSize:12,lineHeight:18,color:'#263C5E'},placeholder:{color:'#9AA5B6'},disabled:{backgroundColor:'#F4F6FA',opacity:.7},hover:{backgroundColor:'#EDF4FF'},focused:{borderColor:'#397BFF',boxShadow:'0 0 0 2px #0866FF12'},overlay:{flex:1},popup:{position:'absolute',borderWidth:1,borderColor:'#D9E6FA',borderRadius:13,backgroundColor:'#FFFFFF',boxShadow:'0 10px 36px #14345C26',overflow:'hidden'},body:{padding:12,gap:5},caption:{fontFamily:fonts.medium,fontSize:10,lineHeight:16,color:'#7C8CA5',paddingHorizontal:3},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4},arrow:{width:30,height:32,alignItems:'center',justifyContent:'center',borderRadius:7,backgroundColor:'#F5F8FD'},heading:{flexDirection:'row',alignItems:'center',gap:2},headingButton:{flexDirection:'row',alignItems:'center',gap:4,minHeight:34,paddingHorizontal:4},headingText:{fontFamily:fonts.semibold,fontSize:11,color:'#29476D'},week:{flexDirection:'row',paddingTop:5},weekday:{width:'14.285714%',fontFamily:fonts.medium,fontSize:10,lineHeight:23,textAlign:'center',color:'#8190A7'},grid:{flexDirection:'row',flexWrap:'wrap'},dayCell:{width:'14.285714%',height:33,alignItems:'center',justifyContent:'center'},day:{width:30,height:30,borderRadius:8,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'transparent'},dayText:{fontFamily:fonts.medium,fontSize:11,color:'#354D6F',fontVariant:['tabular-nums']},outside:{color:'#B7C1CF'},today:{borderColor:'#86B4FF'},selected:{backgroundColor:'#0866FF',borderColor:'#0866FF'},selectedText:{color:'#FFFFFF',fontFamily:fonts.semibold},pickerGrid:{flexDirection:'row',flexWrap:'wrap',paddingVertical:10,gap:6},pickerCell:{flexBasis:'30%',flexGrow:1,minHeight:44,alignItems:'center',justifyContent:'center',borderRadius:7},footer:{flexDirection:'row',justifyContent:'space-between',borderTopWidth:1,borderTopColor:'#EAF0F9',paddingTop:5,marginTop:5},footerButton:{minHeight:32,paddingHorizontal:6,justifyContent:'center'},footerText:{fontFamily:fonts.semibold,fontSize:10,color:'#0866FF'},clear:{fontFamily:fonts.medium,fontSize:10,color:'#73849E'}});
