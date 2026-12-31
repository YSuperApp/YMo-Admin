import {useState} from 'react';
import {Text,TextInput,View} from 'react-native';
import {requestStatuses,requestTopicLabels,type RequestStatus,type ServiceRequestDetail} from '../../services/admin-service-requests';
import {TableButton} from '../drivers/driver-table-controls';
import {requestStyles as s} from './request-styles';
import {RequestAttachmentPreview} from './request-attachment-preview';

export const requestTime=(value:string)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
const statusColors={pending:['#FFF3DA','#9B6418'],processing:['#E9F1FF','#0866FF'],resolved:['#E4F7EB','#16834C'],rejected:['#FFEAF0','#BB3F5B']};
export function RequestStatusBadge({status}:{status:RequestStatus}){return <View style={[s.badge,{backgroundColor:statusColors[status][0]}]}><Text style={[s.badgeText,{color:statusColors[status][1]}]}>{requestStatuses[status]}</Text></View>;}
function Field({label,value}:{label:string;value:string}){return <View style={s.detailField}><Text style={s.label}>{label}</Text><Text selectable style={s.detailValue}>{value}</Text></View>;}
const historyLabels:Record<string,string>={'service-request.claimed':'Tiếp nhận yêu cầu','service-request.reassigned':'Chuyển người phụ trách','service-request.processing':'Cập nhật ghi chú','service-request.resolved':'Đã xử lý yêu cầu','service-request.rejected':'Từ chối yêu cầu'};
export function RequestDetail({detail,userId,busy,onResolve}:{detail:ServiceRequestDetail;userId:string;busy:boolean;onResolve:(resolution:string)=>void}){
 const row=detail.request,[resolution,setResolution]=useState(detail.resolution);
 const editable=row.status==='processing'&&row.assignedAdminId===userId;
 return <View style={s.detail}>
  <View style={s.cardHeader}><Text selectable style={s.code}>{row.id}</Text><RequestStatusBadge status={row.status}/></View>
  <View style={s.detailGrid}><Field label="Người gửi" value={`${row.senderName} · ${row.senderType==='driver'?'Tài xế':'Người dùng'}`}/><Field label="Chuyến đi" value={row.tripCode??'Không gắn chuyến đi'}/><Field label="Chủ đề" value={requestTopicLabels[row.topic]??row.topic}/><Field label="Thời gian gửi" value={requestTime(row.createdAt)}/><Field label="Người tiếp nhận" value={row.assignedAdminName??'Chưa tiếp nhận'}/>{row.resolvedAt&&<Field label="Thời gian kết thúc" value={requestTime(row.resolvedAt)}/>}</View>
  <View style={s.section}><Text style={s.sectionTitle}>Nội dung yêu cầu</Text><View style={s.bodyBox}><Text selectable style={s.body}>{detail.content}</Text></View></View>
  <View style={s.section}><Text style={s.sectionTitle}>Tệp đính kèm ({detail.attachments.length})</Text>{detail.attachments.length?detail.attachments.map((file,index)=><View key={`${file.storageKey}-${index}`} style={s.attachment}><Text style={s.detailValue}>{file.type==='video'?'Video':'Ảnh'} · {file.fileName}</Text><Text style={s.small}>{(file.sizeBytes/1024/1024).toFixed(2)} MB · {file.contentType}</Text><RequestAttachmentPreview type={row.requestType} requestId={row.id} index={index} file={file}/></View>):<Text style={s.small}>Không có tệp đính kèm.</Text>}</View>
  <View style={s.section}><Text style={s.sectionTitle}>Nội dung xử lý{editable?' *':''}</Text><TextInput accessibilityLabel="Nội dung xử lý" multiline maxLength={2000} editable={editable&&!busy} value={resolution} onChangeText={setResolution} placeholder={editable?'Nhập nội dung đã xử lý yêu cầu…':'Chưa có nội dung xử lý.'} placeholderTextColor="#8A98AF" style={[s.notes,!editable&&s.readonly]}/><Text style={s.small}>{resolution.length}/2.000 ký tự</Text></View>
  <View style={s.buttons}>
   {editable&&<TableButton primary label={busy?'Đang xác nhận…':'Xác nhận đã xử lý'} onPress={()=>onResolve(resolution)} disabled={busy||!resolution.trim()}/>}
  </View>
  {row.status==='processing'&&!editable&&<Text style={s.small}>Chỉ người đã tiếp nhận được xác nhận xử lý yêu cầu này.</Text>}
  <View style={s.section}><Text style={s.sectionTitle}>Lịch sử xử lý</Text>{detail.history.length?detail.history.map((event,index)=><View key={`${event.createdAt}-${index}`} style={s.history}><Text style={s.text}>{historyLabels[event.action]??'Cập nhật yêu cầu'} · {event.actorName}</Text><Text style={s.small}>{requestTime(event.createdAt)}</Text>{!!event.note&&<Text style={s.body}>{event.note}</Text>}</View>):<Text style={s.small}>Chưa có thao tác xử lý.</Text>}</View>
 </View>;
}
