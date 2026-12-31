import {Text} from 'react-native';
import type {RequestAttachment,RequestType} from '../../services/admin-service-requests';
import {requestStyles as s} from './request-styles';
export function RequestAttachmentPreview({file}:{file:RequestAttachment;type:RequestType;requestId:string;index:number}){
 return <Text style={s.small}>{file.fileName}</Text>;
}
