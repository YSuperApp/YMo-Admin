import {useEffect,useRef,useState,type ComponentRef} from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import X from 'lucide-react-native/icons/x';
import {fonts} from '../../constants/theme';
import {calendarDays,dateLabel,parseDate,shiftMonth} from '../drivers/driver-date-model';
import {canApplyTripRange,presetTripRange,selectTripRangeDate,tripRangeDays,tripRangePresets,type TripDateRange} from './trip-date-range-model';

export function TripDateRangePicker({value,onChange,disabled=false}:{value:TripDateRange;onChange:(range:TripDateRange)=>void;disabled?:boolean}){
 const {width,height}=useWindowDimensions(),anchor=useRef<ComponentRef<typeof View>>(null);
 const [open,setOpen]=useState(false),[draft,setDraft]=useState<TripDateRange>(value),[cursor,setCursor]=useState({year:2000,month:0});
 const [today,setToday]=useState(''),[position,setPosition]=useState({x:0,y:0,height:0});
 const [endCursor,setEndCursor]=useState({year:2000,month:1}),[chosenPreset,setChosenPreset]=useState('');
 const [modes,setModes]=useState<Record<string,'days'|'months'|'years'>>({}),[yearPages,setYearPages]=useState<Record<string,number>>({});
 const wide=width>=860;
 useEffect(()=>{if(!open||Platform.OS!=='web')return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setOpen(false);}};document.addEventListener('keydown',close,true);return()=>document.removeEventListener('keydown',close,true);},[open]);
 const popupWidth=Math.min(wide?820:390,width-24),popupHeight=Math.min(620,height-24);
 const left=Math.max(12,Math.min(position.x+38-popupWidth,width-popupWidth-12));
 const top=position.y+position.height+8+popupHeight<=height-12?position.y+position.height+8:Math.max(12,height-popupHeight-12);
 const limit=parseDate(today),active=!!(value.fromDate||value.toDate);
 function calendarViews(range:TripDateRange,iso:string){
  const last=parseDate(iso)!,start=parseDate(range.fromDate),end=parseDate(range.toDate);
  let first=start&&range.fromDate>='2000-01-01'&&range.fromDate<=iso?{year:start.year,month:start.month}:{year:last.year,month:last.month};
  let second=end&&range.toDate<=iso?{year:end.year,month:end.month}:{year:last.year,month:last.month};
  if(wide&&first.year===second.year&&first.month===second.month){
   if(second.year*12+second.month<last.year*12+last.month)second=shiftMonth(second.year,second.month,1);
   else if(first.year*12+first.month>2000*12)first=shiftMonth(first.year,first.month,-1);
  }
  setCursor(first);setEndCursor(second);
 }
 function show(){
  if(disabled)return;
  const iso=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  setToday(iso);setDraft({...value});calendarViews(value,iso);
  setModes({});setYearPages({});
  setChosenPreset(tripRangePresets.find(preset=>{const range=presetTripRange(preset.id,iso);return range?.fromDate===value.fromDate&&range.toDate===value.toDate;})?.id??'');
  anchor.current?.measureInWindow((x,y,_width,h)=>{setPosition({x,y,height:h});setOpen(true);});
 }
 function apply(){if(!canApplyTripRange(draft,today))return;onChange(draft);setOpen(false);}
 function quickRange(id:string){const range=presetTripRange(id,today);if(!range)return;setDraft(range);setChosenPreset(id);setModes({});setYearPages({});calendarViews(range,today);}
 function calendar(view:{year:number;month:number},update:(value:{year:number;month:number})=>void,label:string){
  const mode=modes[label]??'days',monthIndex=view.year*12+view.month,maxYear=limit?.year??2000;
  const maxYearPage=Math.max(2000,maxYear-11),yearPage=yearPages[label]??Math.max(2000,Math.min(view.year-5,maxYearPage));
  const previousDisabled=mode==='years'?yearPage<=2000:mode==='months'?view.year<=2000:monthIndex<=2000*12;
  const nextDisabled=mode==='years'?yearPage>=maxYearPage:mode==='months'?view.year>=maxYear:!!limit&&monthIndex>=limit.year*12+limit.month;
  const setMode=(value:'days'|'months'|'years')=>setModes(previous=>({...previous,[label]:value}));
  function changeYear(year:number){update({year,month:year===limit?.year?Math.min(view.month,limit.month):view.month});}
  function move(offset:number){if(mode==='years')setYearPages(previous=>({...previous,[label]:Math.max(2000,Math.min(maxYearPage,yearPage+offset*12))}));else if(mode==='months')changeYear(Math.max(2000,Math.min(maxYear,view.year+offset)));else update(shiftMonth(view.year,view.month,offset));}
  return <View key={label} style={s.calendar}>
   <View style={s.monthHeader}>
    <Pressable accessibilityRole="button" accessibilityLabel={'Xem khoảng trước — '+label} disabled={previousDisabled} onPress={()=>move(-1)} style={[s.arrow,previousDisabled&&s.disabled]}><ChevronLeft size={16} color="#63799A" aria-hidden/></Pressable>
    <View style={s.monthSelects}>{mode==='years'?<Pressable accessibilityRole="button" accessibilityLabel={'Trở về lịch — '+label} onPress={()=>setMode('days')} style={s.periodTrigger}><Text style={s.periodText}>{yearPage} – {yearPage+11}</Text><ChevronDown size={12} color="#71839E" aria-hidden/></Pressable>:<><Pressable accessibilityRole="button" accessibilityLabel={'Chọn tháng — '+label} accessibilityState={{expanded:mode==='months'}} onPress={()=>setMode(mode==='months'?'days':'months')} style={[s.periodTrigger,mode==='months'&&s.periodActive]}><Text style={s.periodText}>Tháng {view.month+1}</Text><ChevronDown size={12} color="#71839E" aria-hidden/></Pressable><Pressable accessibilityRole="button" accessibilityLabel={'Chọn năm — '+label} onPress={()=>setMode('years')} style={s.periodTrigger}><Text style={s.periodText}>{view.year}</Text><ChevronDown size={12} color="#71839E" aria-hidden/></Pressable></>}</View>
    <Pressable accessibilityRole="button" accessibilityLabel={'Xem khoảng sau — '+label} disabled={nextDisabled} onPress={()=>move(1)} style={[s.arrow,nextDisabled&&s.disabled]}><ChevronRight size={16} color="#63799A" aria-hidden/></Pressable>
   </View>
   {mode==='days'?<View style={s.calendarBody}><View style={s.week}>{['T2','T3','T4','T5','T6','T7','CN'].map(day=><Text key={day} style={s.weekday}>{day}</Text>)}</View>
   <View style={s.grid}>{calendarDays(view.year,view.month).map((day,index)=>{
    const blocked=!day.valid||day.iso<'2000-01-01'||day.iso>today;
    const start=day.current&&day.iso===draft.fromDate,end=day.current&&day.iso===draft.toDate,endpoint=start||end;
    const between=day.current&&!!draft.fromDate&&!!draft.toDate&&day.iso>draft.fromDate&&day.iso<draft.toDate;
    return <View key={day.iso} style={[s.dayCell,(between||endpoint)&&s.inRange,(start||index%7===0)&&s.rangeStart,(end||index%7===6)&&s.rangeEnd]}><Pressable accessibilityRole="button" accessibilityLabel={'Chọn ngày '+dateLabel(day.iso)} accessibilityState={{selected:endpoint,disabled:blocked}} disabled={blocked} onPress={()=>{setDraft(previous=>selectTripRangeDate(previous,day.iso));setChosenPreset('');if(!day.current){const selected=parseDate(day.iso)!;update({year:selected.year,month:selected.month});}}} style={({hovered})=>[s.day,day.iso===today&&s.today,endpoint&&s.endpoint,hovered&&!blocked&&!endpoint&&s.hover,blocked&&s.disabled]}><Text style={[s.dayText,!day.current&&s.outside,endpoint&&s.endpointText]}>{day.day}</Text></Pressable></View>;
   })}</View></View>:<View style={s.periodGrid}>{Array.from({length:12},(_,index)=>mode==='months'?index:yearPage+index).map(item=>{
    const blocked=mode==='months'?view.year===maxYear&&item>(limit?.month??11):item>maxYear;
    const selected=mode==='months'?item===view.month:item===view.year;
    return <Pressable key={item} accessibilityRole="button" accessibilityLabel={(mode==='months'?'Tháng '+(item+1):String(item))+' — '+label} accessibilityState={{selected,disabled:blocked}} disabled={blocked} onPress={()=>{if(mode==='months')update({...view,month:item});else changeYear(item);setMode('days');}} style={({hovered})=>[s.periodOption,selected&&s.periodOptionActive,hovered&&s.hover,blocked&&s.disabled]}><Text style={[s.periodOptionText,selected&&s.periodOptionTextActive]}>{mode==='months'?'Tháng '+(item+1):item}</Text></Pressable>;
   })}</View>}
  </View>;
 }
 return <View ref={anchor} collapsable={false}>
  <Pressable accessibilityRole="button" accessibilityLabel={active?`Khoảng ngày: ${dateLabel(value.fromDate)} – ${dateLabel(value.toDate)}`:'Chọn khoảng ngày chuyến xe'} accessibilityHint="Mở lịch chọn ngày bắt đầu và kết thúc" aria-haspopup="dialog" accessibilityState={{disabled,expanded:open}} disabled={disabled} onPress={show} style={({hovered,pressed})=>[s.trigger,active&&s.triggerActive,hovered&&s.hover,pressed&&s.pressed,disabled&&s.disabled]}><CalendarDays size={18} color="#0866FF" aria-hidden/>{active&&<View style={s.dot}/>}</Pressable>
  <Modal transparent visible={open} animationType="fade" accessibilityLabel="Chọn khoảng ngày chuyến xe" onRequestClose={()=>setOpen(false)}>
   <View style={s.overlay}>
    <Pressable accessibilityRole="button" accessibilityLabel="Đóng lịch chọn khoảng ngày" onPress={()=>setOpen(false)} style={StyleSheet.absoluteFill}/>
    <View accessibilityViewIsModal style={[s.popup,{width:popupWidth,maxHeight:popupHeight,left,top}]}>
     <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
      <View style={s.header}><View style={s.headerIcon}><CalendarDays size={20} color="#0866FF" aria-hidden/></View><View style={s.headerCopy}><Text accessibilityRole="header" aria-level={2} style={s.title}>Chọn khoảng ngày</Text><Text accessibilityLiveRegion="polite" style={s.subtitle}>{draft.fromDate&&!draft.toDate?'Chọn ngày kết thúc trên lịch.':!wide&&tripRangeDays(draft)?`${tripRangeDays(draft).toLocaleString('vi-VN')} ngày đã chọn`:'Chọn nhanh hoặc tùy chỉnh khoảng thời gian.'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Đóng lịch" onPress={()=>setOpen(false)} style={s.close}><X size={18} color="#71829C" aria-hidden/></Pressable></View>
      <View style={s.range}><View style={[s.rangeDate,!draft.fromDate&&s.rangeDateActive]}><Text style={s.rangeLabel}>Từ ngày</Text><Text style={s.rangeValue}>{dateLabel(draft.fromDate)||'dd/mm/yyyy'}</Text></View><Text style={s.dash}>→</Text><View style={[s.rangeDate,!!draft.fromDate&&!draft.toDate&&s.rangeDateActive]}><Text style={s.rangeLabel}>Đến ngày</Text><Text style={s.rangeValue}>{dateLabel(draft.toDate)||'dd/mm/yyyy'}</Text></View>{wide&&<View style={s.rangeBadge}><Text style={s.rangeBadgeNumber}>{tripRangeDays(draft).toLocaleString('vi-VN')}</Text><Text style={s.rangeBadgeLabel}>ngày đã chọn</Text></View>}</View>
      <View style={[s.pickerContent,wide&&s.pickerContentWide]}>
       <ScrollView horizontal={!wide} showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false} style={wide?s.presetSidebar:s.presetBar} contentContainerStyle={wide?s.presetList:s.presetRow}>{tripRangePresets.map(preset=><Pressable key={preset.id} accessibilityRole="button" accessibilityLabel={preset.label} accessibilityState={{selected:chosenPreset===preset.id}} onPress={()=>quickRange(preset.id)} style={({hovered})=>[s.preset,chosenPreset===preset.id&&s.presetActive,hovered&&s.hover]}><Text style={[s.presetText,chosenPreset===preset.id&&s.presetTextActive]}>{preset.label}</Text></Pressable>)}</ScrollView>
       <View style={[s.calendars,wide&&s.calendarsWide]}>{calendar(cursor,setCursor,'Lịch bắt đầu')}{wide&&calendar(endCursor,setEndCursor,'Lịch kết thúc')}</View>
      </View>
      <View style={s.footer}><Pressable accessibilityRole="button" onPress={()=>{onChange({fromDate:'',toDate:''});setOpen(false);}} style={s.clearButton}><Text style={s.clearText}>Xóa lọc ngày</Text></Pressable><View style={s.actions}><Pressable accessibilityRole="button" onPress={()=>setOpen(false)} style={s.cancelButton}><Text style={s.cancelText}>Hủy</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Áp dụng khoảng ngày" disabled={!canApplyTripRange(draft,today)} onPress={apply} style={[s.applyButton,!canApplyTripRange(draft,today)&&s.disabled]}><Text style={s.applyText}>Áp dụng</Text></Pressable></View></View>
     </ScrollView>
    </View>
   </View>
  </Modal>
 </View>;
}
const s=StyleSheet.create({
 trigger:{position:'relative',width:38,height:38,borderWidth:1,borderColor:'#DFE5F1',borderRadius:7,alignItems:'center',justifyContent:'center',backgroundColor:'#FFFFFF'},triggerActive:{borderColor:'#81AEFF',backgroundColor:'#EDF4FF'},dot:{position:'absolute',right:6,top:6,width:5,height:5,borderRadius:3,backgroundColor:'#0866FF'},hover:{backgroundColor:'#EFF5FF'},pressed:{opacity:.7},disabled:{opacity:.35},overlay:{flex:1},
 popup:{position:'absolute',borderWidth:1,borderColor:'#E0E8F5',borderRadius:16,backgroundColor:'#FFFFFF',boxShadow:'0 18px 55px #17365E25',overflow:'hidden'},body:{padding:18,gap:14},header:{flexDirection:'row',alignItems:'center',gap:10},headerIcon:{width:36,height:36,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:'#EEF5FF'},headerCopy:{flex:1,minWidth:0,gap:4},title:{fontFamily:fonts.semibold,fontSize:15,lineHeight:21,color:'#233C60'},subtitle:{fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#8190A6'},close:{width:30,height:30,alignItems:'center',justifyContent:'center',borderRadius:8,backgroundColor:'#F5F7FB'},
 range:{flexDirection:'row',alignItems:'center',gap:10},rangeDate:{flex:1,minWidth:0,borderWidth:1,borderColor:'#E3EAF5',borderRadius:9,paddingHorizontal:12,paddingVertical:8,gap:4,backgroundColor:'#FAFBFE'},rangeDateActive:{borderColor:'#A4C3FF',backgroundColor:'#F4F8FF'},rangeLabel:{fontFamily:fonts.regular,fontSize:10,lineHeight:14,color:'#8391A7'},rangeValue:{fontFamily:fonts.semibold,fontSize:12,lineHeight:17,color:'#29476D',fontVariant:['tabular-nums']},dash:{fontSize:16,color:'#A8B4C6'},rangeBadge:{minWidth:94,alignItems:'center',justifyContent:'center',gap:3,paddingHorizontal:14},rangeBadgeNumber:{fontFamily:fonts.bold,fontSize:21,lineHeight:25,color:'#0866FF',fontVariant:['tabular-nums']},rangeBadgeLabel:{fontFamily:fonts.regular,fontSize:9,lineHeight:14,color:'#8391A7'},
 pickerContent:{gap:12},pickerContentWide:{flexDirection:'row',alignItems:'flex-start',gap:14},presetSidebar:{width:138,flexGrow:0,flexShrink:0,maxHeight:372,backgroundColor:'#F7F9FD',borderRadius:10},presetBar:{flexGrow:0},presetList:{gap:1,padding:5},presetRow:{gap:5},preset:{minHeight:26,paddingHorizontal:10,justifyContent:'center',borderRadius:6,borderLeftWidth:2,borderLeftColor:'transparent'},presetActive:{backgroundColor:'#E8F1FF',borderLeftColor:'#0866FF'},presetText:{fontFamily:fonts.medium,fontSize:10,lineHeight:17,color:'#73849D'},presetTextActive:{fontFamily:fonts.semibold,color:'#0866FF'},
 calendars:{minWidth:0},calendarsWide:{flex:1,flexDirection:'row',gap:12},calendar:{flex:1,minWidth:0,gap:8,padding:8,borderWidth:1,borderColor:'#EDF0F7',borderRadius:10},monthHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:3,paddingBottom:4},monthSelects:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:2},periodTrigger:{minHeight:32,paddingHorizontal:5,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4,borderRadius:7},periodActive:{backgroundColor:'#EAF2FF'},periodText:{fontFamily:fonts.semibold,fontSize:11,lineHeight:18,color:'#365075'},arrow:{width:26,height:30,alignItems:'center',justifyContent:'center',borderRadius:7,backgroundColor:'#F5F7FC'},calendarBody:{minHeight:274,gap:5},week:{flexDirection:'row',paddingBottom:4},weekday:{width:'14.285714%',fontFamily:fonts.medium,fontSize:9,lineHeight:24,textAlign:'center',color:'#9AA7BB'},grid:{flexDirection:'row',flexWrap:'wrap',rowGap:2},dayCell:{width:'14.285714%',height:36,alignItems:'center',justifyContent:'center'},inRange:{backgroundColor:'#EDF4FF'},rangeStart:{borderTopLeftRadius:18,borderBottomLeftRadius:18},rangeEnd:{borderTopRightRadius:18,borderBottomRightRadius:18},day:{width:30,height:30,borderRadius:15,borderWidth:1,borderColor:'transparent',alignItems:'center',justifyContent:'center'},today:{borderColor:'#B7CFFF'},endpoint:{borderColor:'#0866FF',backgroundColor:'#0866FF'},dayText:{fontFamily:fonts.medium,fontSize:10,lineHeight:16,color:'#49617F',fontVariant:['tabular-nums']},outside:{color:'#C3CCDA'},endpointText:{color:'#FFFFFF',fontFamily:fonts.semibold},
 periodGrid:{minHeight:274,flexDirection:'row',flexWrap:'wrap',alignContent:'center',gap:7,paddingVertical:10},periodOption:{flexBasis:'30%',flexGrow:1,minHeight:46,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'transparent',borderRadius:8},periodOptionActive:{backgroundColor:'#EAF2FF',borderColor:'#BDD5FF'},periodOptionText:{fontFamily:fonts.medium,fontSize:11,color:'#617794'},periodOptionTextActive:{fontFamily:fonts.semibold,color:'#0866FF'},
 footer:{borderTopWidth:1,borderTopColor:'#EDF1F7',paddingTop:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},actions:{flexDirection:'row',gap:8},clearButton:{minHeight:36,justifyContent:'center',paddingHorizontal:2},clearText:{fontFamily:fonts.medium,fontSize:10,color:'#8191A8'},cancelButton:{minHeight:36,paddingHorizontal:16,justifyContent:'center',borderWidth:1,borderColor:'#E3EAF4',borderRadius:8,backgroundColor:'#FFFFFF'},cancelText:{fontFamily:fonts.medium,fontSize:11,color:'#6B7F9A'},applyButton:{minHeight:36,paddingHorizontal:18,justifyContent:'center',backgroundColor:'#0866FF',borderRadius:8},applyText:{fontFamily:fonts.semibold,fontSize:11,color:'#FFFFFF'}
});
