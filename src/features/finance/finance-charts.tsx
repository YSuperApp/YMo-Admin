import {useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import Svg,{Circle,Defs,G,Line,LinearGradient,Path,Stop,Text as SvgText} from 'react-native-svg';
import ChartNoAxesCombined from 'lucide-react-native/icons/chart-no-axes-combined';
import ChartPie from 'lucide-react-native/icons/chart-pie';
import type {FinancePoint,FinanceShare} from '../../services/admin-finance';
import {financeMoney,type ChartTab} from './finance-model';
import {financeStyles as s} from './finance-styles';

const tabs:{id:ChartTab;label:string}[]=[{id:'revenue',label:'Doanh thu'},{id:'payments',label:'Tiền khách thanh toán'},{id:'payouts',label:'Thu nhập tài xế'},{id:'fees',label:'Phí nền tảng'}];
const short=(value:number)=>new Intl.NumberFormat('vi-VN',{notation:'compact',maximumFractionDigits:1}).format(value);
export function FinanceChart({points,loading}:{points:FinancePoint[]|null;loading:boolean}){
 const [tab,setTab]=useState<ChartTab>('revenue'),[width,setWidth]=useState(650),[selected,setSelected]=useState<number|null>(null);
 const series=tab==='revenue'?'revenue':tab==='payments'?'payments':tab==='payouts'?'payouts':'fees';
 const available=points!==null;
 const data=available?points!.map(point=>({...point,revenue:point[series]})):[],maximum=Math.max(100000,...data.map(point=>Number(point.revenue)))*1.15,minimum=Math.min(0,...data.map(point=>Number(point.revenue)))*1.15;
 const left=43,right=width-18,top=24,bottom=155;
 const x=(index:number)=>left+index*(right-left)/Math.max(1,data.length-1),y=(value:number|string)=>bottom-(Number(value)-minimum)/(maximum-minimum)*(bottom-top);
 const path=data.map((point,index)=>`${index?'L':'M'}${x(index)},${y(point.revenue)}`).join(' ');
 const focus=Math.min(selected??data.length-1,data.length-1),point=data[focus];
 return <View style={[s.card,s.chartCard]}>
  <View style={s.cardHeading}><View style={s.cardTitleRow}><ChartNoAxesCombined size={17} color="#0866FF"/><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Biểu đồ doanh thu</Text></View><View style={s.chartTabs}>{tabs.map(item=><Pressable key={item.id} accessibilityRole="tab" accessibilityState={{selected:tab===item.id}} onPress={()=>{setTab(item.id);setSelected(null);}} style={[s.chartTab,tab===item.id&&s.chartTabActive]}><Text style={[s.chartTabText,tab===item.id&&s.chartTabTextActive]}>{item.label}</Text></Pressable>)}</View></View>
  <View style={s.chartArea} onLayout={event=>setWidth(Math.max(260,event.nativeEvent.layout.width))}>
   {!available?<View style={s.emptyChart}><ChartNoAxesCombined size={28} color="#ADBBD0"/><Text style={s.emptyTitle}>{loading?'Đang tải biểu đồ…':'Chưa có dữ liệu cho chỉ số này'}</Text><Text style={s.note}>Chọn doanh thu hoặc phí nền tảng để xem dữ liệu hiện có.</Text></View>:<>
    <Svg width="100%" height={188} viewBox={`0 0 ${width} 188`}>
     <Defs><LinearGradient id="finance-area" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2C9BFF" stopOpacity={.3}/><Stop offset="1" stopColor="#2C9BFF" stopOpacity={.015}/></LinearGradient></Defs>
     {[0,.25,.5,.75,1].map(ratio=>{const tick=minimum+(maximum-minimum)*ratio;return <G key={ratio}><Line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#EDF2F8"/><SvgText x={left-9} y={y(tick)+3} textAnchor="end" fontSize={9} fill="#8290A6">{short(Math.round(tick))}</SvgText></G>;})}
     {data.length>0&&<><Path d={`${path} L${x(data.length-1)},${y(0)} L${left},${y(0)} Z`} fill="url(#finance-area)"/><Path d={path} fill="none" stroke="#1677FF" strokeWidth={2.2}/></>}
     {point&&<Line x1={x(focus)} x2={x(focus)} y1={y(point.revenue)} y2={bottom} stroke="#85BAFF" strokeDasharray="3 3"/>}
     {data.map((item,index)=><G key={index}><Circle cx={x(index)} cy={y(item.revenue)} r={index===focus?4:2.5} fill={index===focus?'#1677FF':'#FFFFFF'} stroke="#1677FF" strokeWidth={1.5}/>{(index%Math.ceil(data.length/7)===0||index===data.length-1)&&<SvgText x={x(index)} y={178} textAnchor="middle" fontSize={9} fill="#71839F">{item.label}</SvgText>}</G>)}
    </Svg>
    <View pointerEvents="box-none" style={{position:'absolute',left:0,right:0,top:0,height:188}}>
     {data.map((item,index)=>{
      const start=index===0?left:(x(index-1)+x(index))/2,end=index===data.length-1?right:(x(index)+x(index+1))/2;
      return <Pressable key={index} accessibilityRole="button" accessibilityLabel={`${tabs.find(value=>value.id===tab)!.label} ${item.label}: ${financeMoney(item.revenue)}`} accessibilityState={{selected:index===focus}} onPress={()=>setSelected(index)} style={{position:'absolute',left:start,top,width:Math.max(1,end-start),height:bottom-top+8}}/>;
     })}
    </View>
    <View style={{position:'absolute',top:0,right:0,backgroundColor:'#0866FF',paddingHorizontal:8,paddingVertical:5,borderRadius:6}}><Text style={{color:'#FFFFFF',fontSize:10}}>{point?financeMoney(point.revenue):'0 ₫'}</Text></View>
   </>}
  </View>
  <Text style={s.chartNote}>{!available?'Đang chờ dữ liệu tài chính.':tab==='payments'?'Cước đã thanh toán, gồm tiền mặt khách trả trực tiếp tài xế.':tab==='payouts'?'Thu nhập chuyến hoàn thành sau khi trừ phí nền tảng.':'Phí nền tảng đã ghi nhận trong kỳ, có tính giao dịch đảo phí.'}</Text>
 </View>;
}
export function RevenueMix({shares}:{shares:FinanceShare[]|null}){
 const total=shares?shares.reduce((sum,row)=>sum+BigInt(row.amount),0n).toString():null,circumference=2*Math.PI*58;
 const meta={bike:{label:'YMo Bike',color:'#0866FF'},car:{label:'YMo Car',color:'#0ABD77'},other:{label:'Phí khác',color:'#A150F8'}};
 let offset=0;
 return <View style={[s.card,s.mixCard]}><View style={s.cardTitleRow}><ChartPie size={17} color="#0866FF"/><Text accessibilityRole="header" aria-level={2} style={s.cardTitle}>Cơ cấu doanh thu</Text></View>
  <View style={s.mixBody}><View style={s.donut}><Svg width={142} height={142} viewBox="0 0 142 142"><Circle cx={71} cy={71} r={58} fill="none" stroke="#EDF2FA" strokeWidth={13}/><G transform="rotate(-90 71 71)">{shares?.map(row=>{const size=(row.percent??0)/100*circumference,start=offset;offset+=size;return row.percent!==null&&row.percent>0?<Circle key={row.code} cx={71} cy={71} r={58} fill="none" stroke={meta[row.code].color} strokeWidth={13} strokeDasharray={`${size} ${circumference-size}`} strokeDashoffset={-start}/>:null;})}</G></Svg><View style={s.donutCenter}><Text style={[s.donutValue,{fontSize:14}]}>{financeMoney(total)}</Text><Text style={s.donutLabel}>Tổng doanh thu</Text></View></View>
   <View style={s.legend}>{(['bike','car','other'] as const).map(code=>{const item=meta[code],row=shares?.find(value=>value.code===code);return <View key={code} style={s.legendRow}><View style={[s.dot,{backgroundColor:item.color}]}/><Text style={s.legendName}>{item.label}</Text><Text style={[s.legendValue,{flexShrink:1,textAlign:'right'}]}>{financeMoney(row?.amount)}{row?.percent!==null&&row?.percent!==undefined?` (${row.percent.toLocaleString('vi-VN')}%)`:''}</Text></View>;})}</View>
  </View><Text style={s.note}>Phí nền tảng theo dịch vụ trong kỳ đã chọn.</Text>
 </View>;
}
