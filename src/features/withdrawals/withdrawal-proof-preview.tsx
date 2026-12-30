import {useEffect,useState} from 'react';
import {ActivityIndicator,Image,StyleSheet,Text,View} from 'react-native';
import {fonts} from '../../constants/theme';
import {getWithdrawalProof} from '../../services/admin-withdrawals';
import {previewFormat} from '../drivers/driver-file-preview-model';

export function WithdrawalProofPreview({id,proofKey,compact=false}:{id:string;proofKey:string;compact?:boolean}){
 const [resource,setResource]=useState<{key:string;url:string;error:boolean}|null>(null);
 useEffect(()=>{
  const scope=new AbortController();let objectUrl='';
  void (async()=>{try{const blob=await getWithdrawalProof(id,scope.signal);const mime=previewFormat(new Uint8Array(await blob.slice(0,16).arrayBuffer()));if(!mime||mime==='application/pdf')throw Error('Invalid image');if(scope.signal.aborted)return;objectUrl=URL.createObjectURL(new Blob([blob],{type:mime}));setResource({key:proofKey,url:objectUrl,error:false});}catch{if(!scope.signal.aborted)setResource({key:proofKey,url:'',error:true});}})();
  return()=>{scope.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[id,proofKey]);
 const current=resource?.key===proofKey?resource:null;
 return <View style={[s.frame,compact&&{height:180,borderWidth:0,backgroundColor:'transparent'}]}>{!current?<ActivityIndicator color="#0866FF" accessibilityLabel="Đang tải ảnh chuyển khoản"/>:current.error?<Text accessibilityRole="alert" style={s.error}>Chưa tải được ảnh. Vui lòng tải lại trang để thử lại.</Text>:<Image accessibilityLabel="Ảnh chứng từ chuyển khoản" source={{uri:current.url}} resizeMode="contain" style={s.image} onError={()=>setResource({key:proofKey,url:'',error:true})}/>}</View>;
}
const s=StyleSheet.create({frame:{height:240,width:'100%',borderWidth:1,borderColor:'#E5EAF1',borderRadius:8,backgroundColor:'#F8FAFC',alignItems:'center',justifyContent:'center',overflow:'hidden'},image:{width:'100%',height:'100%'},error:{fontFamily:fonts.regular,fontSize:11,lineHeight:19,color:'#BA3751',padding:16}});
