import {useEffect,useState} from 'react';
import {ActivityIndicator,Modal,Platform,Pressable,StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import X from 'lucide-react-native/icons/x';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Download from 'lucide-react-native/icons/download';
import {fonts} from '../../constants/theme';
import {officeFile} from '../../services/admin-drivers';
import {fitPreviewImage,previewFormat,type PreviewMime} from './driver-file-preview-model';

type Resource={url:string;mime:PreviewMime};
export function DriverFilePreview({driverId,fileKey,label,onClose}:{driverId:string;fileKey:string;label:string;onClose:()=>void}){
 const {width,height}=useWindowDimensions();const [resource,setResource]=useState<Resource|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 const [zoom,setZoom]=useState(1),[natural,setNatural]=useState({width:0,height:0}),[viewport,setViewport]=useState({width:0,height:0});
 useEffect(()=>{
  const scope=new AbortController();let objectUrl='';
  const timer=setTimeout(()=>{setLoading(true);setError('');setResource(null);setNatural({width:0,height:0});setZoom(1);
   void (async()=>{
    try{
     const blob=await officeFile(driverId,fileKey,scope.signal);const header=new Uint8Array(await blob.slice(0,16).arrayBuffer());if(scope.signal.aborted)return;
     const mime=previewFormat(header);if(!mime)throw Error('File không phải ảnh JPEG, PNG, WebP hoặc PDF được hỗ trợ.');
     objectUrl=URL.createObjectURL(new Blob([blob],{type:mime}));setResource({url:objectUrl,mime});
    }catch(failure){if(!scope.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được tài liệu.');}
    finally{if(!scope.signal.aborted)setLoading(false);}
   })();
  },0);
  return()=>{clearTimeout(timer);scope.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[driverId,fileKey,attempt]);
 function download(){if(!resource||Platform.OS!=='web')return;const link=document.createElement('a');link.href=resource.url;const extension=resource.mime==='application/pdf'?'pdf':resource.mime==='image/jpeg'?'jpg':resource.mime.split('/')[1];link.download=label.replace(/[\\/:*?"<>|]/g,'_')+'.'+extension;link.click();}
 const image=resource?.mime.startsWith('image/');const fitted=fitPreviewImage(natural.width,natural.height,Math.max(1,viewport.width-32),Math.max(1,viewport.height-32),zoom);
 return <Modal transparent visible animationType="fade" accessibilityLabel={`Xem tài liệu: ${label}`} onRequestClose={onClose}>
  <View style={s.overlay}>
   <View aria-hidden style={StyleSheet.absoluteFill} onStartShouldSetResponder={()=>true} onResponderRelease={onClose}/>
   <View testID="driver-file-preview-panel" style={[s.dialog,{width:Math.min(1100,width-24),height:Math.min(820,Math.max(160,height-32))}]}>
    <View style={s.header}><View style={s.headingCopy}><Text accessibilityRole="header" aria-level={2} numberOfLines={2} style={s.title}>{label}</Text><Text style={s.subtitle}>{loading?'Đang tải tài liệu…':resource?.mime==='application/pdf'?'Tài liệu PDF':resource?'Ảnh giấy tờ':'Xem file đã lưu'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Đóng cửa sổ xem file" onPress={onClose} style={s.close}><X size={21} color="#3F577A"/></Pressable></View>
    <View style={s.body} onLayout={event=>setViewport({width:event.nativeEvent.layout.width,height:event.nativeEvent.layout.height})}>
     {loading?<View style={s.center}><ActivityIndicator color="#0866FF"/><Text style={s.hint}>Đang tải file đã lưu…</Text></View>:error?<View style={s.center}><Text accessibilityRole="alert" style={s.error}>{error}</Text><Pressable accessibilityRole="button" onPress={()=>setAttempt(value=>value+1)} style={s.button}><Text style={s.buttonText}>Thử lại</Text></Pressable></View>:resource&&Platform.OS==='web'?(resource.mime==='application/pdf'?<iframe title={`Tài liệu PDF: ${label}`} src={resource.url+'#view=FitH'} referrerPolicy="no-referrer" style={{width:'100%',height:'100%',border:0,display:'block'}} onError={()=>setError('Trình duyệt chưa hiển thị được PDF. Bạn có thể tải file để xem.')}/>:<div style={{width:'100%',height:'100%',overflow:'auto',boxSizing:'border-box'}}><div style={{width:Math.max(viewport.width,fitted.width+32),height:Math.max(viewport.height,fitted.height+32),display:'flex',alignItems:'center',justifyContent:'center'}}><img alt={label} src={resource.url} draggable={false} onLoad={event=>setNatural({width:event.currentTarget.naturalWidth,height:event.currentTarget.naturalHeight})} onError={()=>setError('Không hiển thị được ảnh. Bạn có thể thử lại hoặc tải file để xem.')} style={{width:fitted.width,height:fitted.height,objectFit:'contain',display:'block'}}/></div></div>):null}
    </View>
    <View style={s.footer}>
     <View style={s.zoomControls}>{image&&!error&&<><Pressable accessibilityRole="button" accessibilityLabel="Thu nhỏ ảnh" disabled={zoom<=.5} onPress={()=>setZoom(value=>Math.max(.5,Math.round((value-.25)*100)/100))} style={[s.iconButton,zoom<=.5&&s.disabled]}><Minus size={17} color="#2468C9"/></Pressable><Text accessibilityLiveRegion="polite" style={s.zoomText}>{Math.round(zoom*100)}%</Text><Pressable accessibilityRole="button" accessibilityLabel="Phóng to ảnh" disabled={zoom>=3} onPress={()=>setZoom(value=>Math.min(3,Math.round((value+.25)*100)/100))} style={[s.iconButton,zoom>=3&&s.disabled]}><Plus size={17} color="#2468C9"/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Hiển thị ảnh vừa khung" onPress={()=>setZoom(1)} style={s.button}><Text style={s.buttonText}>Vừa khung</Text></Pressable></>}</View>
     {!!resource&&<Pressable accessibilityRole="button" accessibilityLabel="Tải xuống file đang xem" onPress={download} style={s.download}><Download size={16} color="#0866FF"/><Text style={s.buttonText}>Tải xuống</Text></Pressable>}
    </View>
   </View>
  </View>
 </Modal>;
}
const s=StyleSheet.create({overlay:{flex:1,backgroundColor:'#0D1D3C99',alignItems:'center',justifyContent:'center'},dialog:{backgroundColor:'#FFFFFF',borderRadius:14,overflow:'hidden',boxShadow:'0 18px 64px #0C244A33'},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,paddingLeft:20,paddingVertical:10,paddingRight:10,borderBottomWidth:1,borderBottomColor:'#E3EAF5'},headingCopy:{flex:1,minWidth:0,gap:4},title:{fontFamily:fonts.semibold,fontSize:15,color:'#223B61'},subtitle:{fontFamily:fonts.regular,fontSize:10,color:'#8190A8'},close:{width:42,height:42,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:'#F0F5FC'},body:{flex:1,minHeight:0,backgroundColor:'#EFF3F9'},center:{flex:1,alignItems:'center',justifyContent:'center',gap:14,padding:24},hint:{fontFamily:fonts.regular,fontSize:12,color:'#6D7F9A'},error:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,textAlign:'center',color:'#BE3851'},footer:{padding:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',borderTopWidth:1,borderTopColor:'#E3EAF5'},zoomControls:{flexDirection:'row',alignItems:'center',gap:6},iconButton:{width:34,height:34,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#DDE7F5',borderRadius:7},button:{minHeight:34,justifyContent:'center',paddingHorizontal:12,borderWidth:1,borderColor:'#DDE7F5',borderRadius:7},buttonText:{fontFamily:fonts.semibold,fontSize:11,color:'#2468C9'},zoomText:{fontFamily:fonts.medium,fontSize:11,color:'#547297',minWidth:40,textAlign:'center',fontVariant:['tabular-nums']},download:{minHeight:34,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,paddingHorizontal:12,borderWidth:1,borderColor:'#DDE7F5',borderRadius:7},disabled:{opacity:.4}});
