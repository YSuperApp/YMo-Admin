import {ScrollView,StyleSheet,Text,View} from 'react-native';
import {fonts} from '../../constants/theme';
import type {Paper} from '../../services/admin-drivers';
import {printDriverContract} from './contract-print';
import {DetailCard,DetailField,detailUi as ui} from './driver-detail-ui';
import {TableButton} from './driver-table-controls';

export function DriverDetailContract({contract,onError}:{contract:Paper|null;onError:(message:string)=>void}){
 if(!contract)return null;
 const content=String(contract.content||'');
 const signed=typeof contract.signedAt==='string'?new Date(contract.signedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
 return <DetailCard title="Hợp đồng tài xế" icon="file">
  <View style={ui.grid}><DetailField label="Số hợp đồng" value={String(contract.contractNumber||'—')} icon="file"/><DetailField label="Phiên bản" value={String(contract.version||'—')} icon="file"/><DetailField label="Thời điểm ký" value={signed} icon="calendar"/></View>
  {!!content&&<>
   <ScrollView nestedScrollEnabled style={s.body}><Text selectable style={s.content}>{content}</Text></ScrollView>
   <View style={ui.actions}><TableButton label="In / lưu PDF hợp đồng" onPress={()=>{try{printDriverContract(content);}catch(failure){onError(failure instanceof Error?failure.message:'Chưa mở được bản in.');}}}/></View>
  </>}
 </DetailCard>;
}
const s=StyleSheet.create({body:{maxHeight:280},content:{fontFamily:fonts.regular,fontSize:12,lineHeight:21,color:'#415A7D'}});
