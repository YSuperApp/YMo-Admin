import {useEffect,useState} from 'react';
import {ActivityIndicator,Image,Pressable,Text,View} from 'react-native';
import {getRequestAttachment,type RequestAttachment,type RequestType} from '../../services/admin-service-requests';
import {requestStyles as s} from './request-styles';

export function RequestAttachmentPreview({file,type,requestId,index}:{file:RequestAttachment;type:RequestType;requestId:string;index:number}){
 const [uri,setUri]=useState(''),[error,setError]=useState('');
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();let objectUrl='';
  void getRequestAttachment(type,requestId,index,controller.signal).then(blob=>{if(!controller.signal.aborted){if(blob.type!==file.contentType||blob.size!==file.sizeBytes)throw Error('Tệp đính kèm không khớp thông tin yêu cầu.');objectUrl=URL.createObjectURL(blob);setUri(objectUrl);}}).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Không tải được tệp đính kèm.');});
  return()=>{controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[type,requestId,index,file.contentType,file.sizeBytes,revision]);
 if(error)return <View><Text accessibilityRole="alert" style={s.error}>{error}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Tải lại tệp ${file.fileName}`} onPress={()=>{setError('');setUri('');setRevision(value=>value+1);}} style={{minHeight:36,justifyContent:'center'}}><Text style={s.code}>Tải lại tệp</Text></Pressable></View>;
 if(!uri)return <View style={{minHeight:60,justifyContent:'center'}}><ActivityIndicator color="#0866FF" accessibilityLabel="Đang tải tệp đính kèm"/></View>;
 return file.type==='video'?<video src={uri} controls playsInline preload="metadata" aria-label={file.fileName} style={{width:'100%',maxHeight:280,borderRadius:6}}/>
  :<Image source={{uri}} accessibilityLabel={file.fileName} resizeMode="contain" style={{width:'100%',height:220}} onError={()=>setError('Không hiển thị được ảnh đính kèm.')}/>;
}
