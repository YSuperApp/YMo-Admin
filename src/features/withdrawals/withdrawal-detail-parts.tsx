import {useState,type ComponentType,type PropsWithChildren} from 'react';
import {Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Coins from 'lucide-react-native/icons/coins';
import User from 'lucide-react-native/icons/user';
import Phone from 'lucide-react-native/icons/phone';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import FileText from 'lucide-react-native/icons/file-text';
import Landmark from 'lucide-react-native/icons/landmark';
import CreditCard from 'lucide-react-native/icons/credit-card';
import Copy from 'lucide-react-native/icons/copy';
import Check from 'lucide-react-native/icons/check';
import Clock from 'lucide-react-native/icons/clock-3';
import CloudUpload from 'lucide-react-native/icons/cloud-upload';
import Image from 'lucide-react-native/icons/image';
import {fonts} from '../../constants/theme';
import {withdrawalMoney,type WithdrawalDetail} from '../../services/admin-withdrawals';
import {WithdrawalBadge} from './withdrawal-ui';
import {WithdrawalPaymentQr} from './withdrawal-payment-qr';

type Glyph=ComponentType<{size?:number;color?:string;strokeWidth?:number}>;
const time=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});

export function WithdrawalSectionHeading({icon:Icon,title,subtitle}:{icon:Glyph;title:string;subtitle?:string}){
 return <View style={s.sectionHeading}><View style={s.iconTile}><Icon size={20} color="#0866FF" strokeWidth={1.8}/></View><View style={s.headingText}><Text accessibilityRole="header" aria-level={2} style={s.sectionTitle}>{title}</Text>{subtitle&&<Text style={s.subtitle}>{subtitle}</Text>}</View></View>;
}

export function WithdrawalCopyButton({value,label}:{value:string;label:string}){
 const [copied,setCopied]=useState(''),[failed,setFailed]=useState(false);
 async function copy(){try{if(Platform.OS!=='web'||!navigator.clipboard)throw Error();await navigator.clipboard.writeText(value);setCopied(value);setFailed(false);}catch{setFailed(true);}}
 const done=copied===value,Icon=done?Check:Copy;
 return <View style={s.copyWrap}><Pressable accessibilityRole="button" accessibilityLabel={done?`Đã sao chép ${label}`:`Sao chép ${label}`} onPress={()=>void copy()} style={({hovered})=>[s.copyButton,hovered&&s.copyHover]}><Icon size={14} color={done?'#159367':'#526783'}/></Pressable>{failed&&<Text accessibilityLiveRegion="polite" style={s.copyError}>Chưa sao chép được</Text>}</View>;
}

function Metadata({icon:Icon,label,value,compact}:{icon:Glyph;label:string;value:string;compact:boolean}){
 return <View style={[s.metadata,compact&&{flexBasis:'45%'}]}><View style={s.smallIcon}><Icon size={16} color="#0866FF" strokeWidth={1.8}/></View><View style={s.metadataText}><Text style={s.metaLabel}>{label}</Text><Text selectable style={s.metaValue}>{value}</Text></View></View>;
}

export function WithdrawalSummary({data,compact=false}:{data:WithdrawalDetail;compact?:boolean}){
 const row=data.request;
 return <View style={s.summaryCard}>
  <View style={s.summaryTop}><LinearGradient colors={['#3994FF','#0866FF']} start={{x:0,y:0}} end={{x:0.9,y:1}} style={s.amountBanner}>
   <View pointerEvents="none" style={s.bannerWave}/><View pointerEvents="none" style={s.bannerWaveLight}/><Coins size={34} color="#FFFFFF" strokeWidth={1.4}/><View style={s.amountCopy}><Text style={s.amountLabel}>Số tiền yêu cầu</Text><Text style={[s.amount,compact&&{fontSize:24,lineHeight:33}]}>{withdrawalMoney(row.amount)}</Text></View>
  </LinearGradient>{row.status==='Processing'?<View style={s.processing}><Clock size={15} color="#E38B00"/><Text style={s.processingText}>Đang xử lý</Text></View>:<WithdrawalBadge status={row.status}/>}</View>
  <View style={s.metadataGrid}>{[{icon:User,label:'Tài xế',value:row.driverName},{icon:Phone,label:'Số điện thoại',value:row.phoneNumber||'Chưa có'},{icon:CalendarDays,label:'Ngày yêu cầu',value:time(row.createdAt)},{icon:ShieldCheck,label:'Nhân viên xử lý',value:data.handledByName||'Chưa có người nhận'}].map(item=><Metadata key={item.label} {...item} compact={compact}/>)}</View>
  <View style={s.requestId}><FileText size={14} color="#8A9BB7"/><Text style={s.requestIdLabel}>Mã yêu cầu: <Text selectable style={s.requestIdValue}>{row.id}</Text></Text><WithdrawalCopyButton value={row.id} label="mã yêu cầu"/></View>
 </View>;
}

function BankRow({icon:Icon,label,value,copy=false}:{icon:Glyph;label:string;value:string;copy?:boolean}){
 return <View style={s.bankRow}><View style={s.smallIcon}><Icon size={16} color="#0866FF" strokeWidth={1.8}/></View><Text style={s.bankLabel}>{label}</Text><Text selectable style={s.bankValue}>{value}</Text>{copy?<WithdrawalCopyButton value={value} label={label.toLowerCase()}/>:<View style={s.copySpacer}/>}</View>;
}

export function WithdrawalTransferCard({data}:{data:WithdrawalDetail}){
 return <View style={s.transferCard}>
  <WithdrawalSectionHeading icon={Landmark} title="Chuyển khoản cho tài xế"/>
  <View style={s.qrArea}>
   {data.qrPayload?<WithdrawalPaymentQr payload={data.qrPayload}/>:<Text style={s.warning}>{data.qrUnavailableReason||'Chưa có QR cho ngân hàng này.'}</Text>}
   {data.qrPayload&&<Text style={s.qrHint}>Quét QR bằng ứng dụng ngân hàng</Text>}<View style={s.amountPill}><Text style={s.transferAmount}>{withdrawalMoney(data.request.amount)}</Text></View>
  </View>
  <View><BankRow icon={FileText} label="Nội dung chuyển khoản" value={data.paymentContent} copy/>{data.bank&&<><BankRow icon={Landmark} label="Ngân hàng thụ hưởng" value={data.bank.bankName}/><BankRow icon={CreditCard} label="Số tài khoản" value={data.bank.accountNumber} copy/><BankRow icon={User} label="Chủ tài khoản" value={data.bank.accountHolderName}/></>}</View>
 </View>;
}

export function WithdrawalProofDropZone({disabled,onChoose,onFile,children}:PropsWithChildren<{disabled:boolean;onChoose:()=>void;onFile:(file:File)=>void}>){
 const [dragging,setDragging]=useState(false);
 const body=<Pressable accessibilityRole="button" accessibilityLabel="Chọn ảnh chuyển khoản hoặc kéo thả ảnh vào đây" accessibilityState={{disabled}} disabled={disabled} onPress={onChoose} style={[s.dropzone,dragging&&s.dragging,disabled&&{opacity:0.6}]}>
  {children||<><View pointerEvents="none" style={s.imageDecoration}><Image size={65} color="#D3E4FF" strokeWidth={1.4}/></View><CloudUpload size={32} color="#0866FF" strokeWidth={1.7}/><Text style={s.dropTitle}>Chưa có ảnh chuyển khoản</Text><Text style={s.dropHint}>Kéo thả ảnh vào đây hoặc nhấn Tải ảnh chuyển khoản</Text></>}
 </Pressable>;
 if(Platform.OS!=='web')return body;
 return <div style={{minWidth:0}} onDragOver={event=>{event.preventDefault();if(!disabled){event.dataTransfer.dropEffect='copy';setDragging(true);}}} onDragLeave={()=>setDragging(false)} onDrop={event=>{event.preventDefault();setDragging(false);const file=event.dataTransfer.files?.[0];if(file&&!disabled)onFile(file);}}>{body}</div>;
}

const s=StyleSheet.create({
 copySpacer:{width:27,flexShrink:0},
 sectionHeading:{flexDirection:'row',alignItems:'center',gap:10},iconTile:{width:34,height:34,borderRadius:10,backgroundColor:'#E8F1FF',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#DFEBFF'},headingText:{flex:1,minWidth:0,gap:3},sectionTitle:{fontFamily:fonts.bold,fontSize:14,lineHeight:21,color:'#162541'},subtitle:{fontFamily:fonts.regular,fontSize:10,lineHeight:17,color:'#70819F'},
 summaryCard:{padding:16,gap:16,borderWidth:1,borderColor:'#DFE8F9',borderRadius:15,backgroundColor:'#FFFFFFE8',boxShadow:'0 3px 12px #315C9B0B'},summaryTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12},amountBanner:{minWidth:0,maxWidth:360,flexGrow:1,flexBasis:210,paddingHorizontal:18,paddingVertical:12,borderRadius:11,backgroundColor:'#0866FF',overflow:'hidden',flexDirection:'row',alignItems:'center',gap:15},bannerWave:{position:'absolute',width:210,height:110,right:-35,bottom:-74,borderRadius:100,backgroundColor:'#8AC5FF',opacity:0.35,transform:[{rotate:'-18deg'}]},bannerWaveLight:{position:'absolute',width:140,height:90,right:-55,bottom:-52,borderRadius:80,backgroundColor:'#CBE7FF',opacity:0.24,transform:[{rotate:'-18deg'}]},amountCopy:{gap:0,flex:1,minWidth:0},amountLabel:{fontFamily:fonts.medium,fontSize:10,lineHeight:17,color:'#F0F7FF'},amount:{fontFamily:fonts.extraBold,fontSize:29,lineHeight:37,color:'#FFFFFF'},processing:{flexDirection:'row',alignItems:'center',gap:6,borderRadius:20,backgroundColor:'#FFF4D8',paddingHorizontal:12,paddingVertical:7},processingText:{fontFamily:fonts.semibold,fontSize:10,lineHeight:17,color:'#B56C00'},
 metadataGrid:{flexDirection:'row',flexWrap:'wrap',columnGap:12,rowGap:14},metadata:{flex:1,flexBasis:'22%',minWidth:0,flexDirection:'row',gap:8,alignItems:'center'},smallIcon:{width:27,height:27,borderRadius:8,backgroundColor:'#EDF4FF',alignItems:'center',justifyContent:'center',flexShrink:0},metadataText:{flex:1,minWidth:0,gap:3},metaLabel:{fontFamily:fonts.regular,fontSize:9,lineHeight:15,color:'#7586A2'},metaValue:{fontFamily:fonts.semibold,fontSize:10,lineHeight:17,color:'#233957'},requestId:{flexDirection:'row',alignItems:'center',gap:8,borderTopWidth:1,borderTopColor:'#E9EFF9',paddingTop:10},requestIdLabel:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#7385A3',flexShrink:1},requestIdValue:{color:'#7385A3'},
 copyWrap:{flexShrink:0},copyButton:{width:27,height:27,alignItems:'center',justifyContent:'center',borderRadius:6},copyHover:{backgroundColor:'#EAF2FF'},copyError:{fontFamily:fonts.regular,fontSize:9,lineHeight:15,color:'#AF4054',maxWidth:70},
 transferCard:{padding:16,gap:14,borderWidth:1,borderColor:'#DFE8F9',borderRadius:15,backgroundColor:'#FFFFFFE8',boxShadow:'0 3px 12px #315C9B0B',minWidth:0},qrArea:{alignItems:'center',gap:14,paddingTop:8,paddingBottom:4,overflow:'hidden'},qrHint:{fontFamily:fonts.regular,fontSize:10,lineHeight:17,color:'#70819F',textAlign:'center'},amountPill:{paddingHorizontal:22,paddingVertical:4,borderRadius:20,backgroundColor:'#E4EEFF'},transferAmount:{fontFamily:fonts.bold,fontSize:20,lineHeight:28,color:'#0866FF'},warning:{padding:12,borderRadius:8,backgroundColor:'#FFFAEF',fontFamily:fonts.regular,fontSize:11,lineHeight:20,color:'#9C6619'},bankRow:{paddingVertical:10,flexDirection:'row',alignItems:'center',gap:9,borderTopWidth:1,borderTopColor:'#E8EFF9'},bankLabel:{fontFamily:fonts.medium,fontSize:10,lineHeight:17,color:'#5C708E',flex:1,minWidth:0},bankValue:{fontFamily:fonts.semibold,fontSize:10,lineHeight:18,color:'#192E4B',flex:1.35,minWidth:0},
 dropzone:{width:'100%',minHeight:144,padding:16,borderRadius:10,borderWidth:1,borderStyle:'dashed',borderColor:'#8DB8FF',backgroundColor:'#F3F7FF',alignItems:'center',justifyContent:'center',gap:7,overflow:'hidden'},dragging:{borderColor:'#0866FF',backgroundColor:'#E7F0FF'},dropTitle:{fontFamily:fonts.semibold,fontSize:11,lineHeight:19,color:'#213957'},dropHint:{fontFamily:fonts.regular,fontSize:10,lineHeight:18,color:'#7688A5',textAlign:'center'},imageDecoration:{position:'absolute',right:28,top:25,opacity:0.7,transform:[{rotate:'12deg'}]},
});
