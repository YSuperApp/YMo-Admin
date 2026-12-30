import {useEffect,useState} from 'react';
import {ActivityIndicator,Image,Platform,StyleSheet,Text,View} from 'react-native';
import {fonts} from '../../constants/theme';
import {officeFile} from '../../services/admin-drivers';
import {previewFormat,type PreviewMime} from './driver-file-preview-model';

export function DriverFileThumbnail({driverId,fileKey,label}:{driverId:string;fileKey:string;label:string}){
 const [resource,setResource]=useState<{url:string;mime:PreviewMime}|null>(null);
 const [error,setError]=useState(false);
 useEffect(()=>{
  if(Platform.OS!=='web')return;
  const scope=new AbortController();let objectUrl='';
  void (async()=>{
   try{
    const blob=await officeFile(driverId,fileKey,scope.signal);
    const mime=previewFormat(new Uint8Array(await blob.slice(0,16).arrayBuffer()));
    if(scope.signal.aborted)return;
    if(!mime)throw Error('Unsupported document');
    objectUrl=URL.createObjectURL(new Blob([blob],{type:mime}));
    setResource({url:objectUrl,mime});
   }catch{if(!scope.signal.aborted)setError(true);}
  })();
  return()=>{scope.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[driverId,fileKey]);
 if(Platform.OS!=='web')return null;
 return <View style={s.frame}>
  {error?<Text accessibilityRole="alert" style={s.error}>Chưa hiển thị được tài liệu. Bấm Xem file đã lưu để thử lại.</Text>:!resource?<ActivityIndicator accessibilityLabel={'Đang tải '+label.toLowerCase()} color="#0866FF"/>:resource.mime==='application/pdf'?<iframe title={label} src={resource.url+'#view=FitH'} referrerPolicy="no-referrer" onError={()=>setError(true)} style={{width:'100%',height:220,border:0,display:'block'}}/>:<Image accessibilityLabel={label} source={{uri:resource.url}} resizeMode="contain" style={s.image} onError={()=>setError(true)}/>}
 </View>;
}

const s=StyleSheet.create({frame:{minHeight:100,justifyContent:'center',backgroundColor:'#F0F5FE',borderRadius:8,overflow:'hidden'},image:{width:'100%',height:180},error:{padding:12,fontFamily:fonts.regular,fontSize:11,lineHeight:18,color:'#BD3653'}});
