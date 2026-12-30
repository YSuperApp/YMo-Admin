import {useEffect,useState} from 'react';
import {ActivityIndicator,Image,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import ImagePlus from 'lucide-react-native/icons/image-plus';
import Check from 'lucide-react-native/icons/check';
import {fonts} from '../../constants/theme';
import {officeFile} from '../../services/admin-drivers';
import {Field} from './driver-controls';
import {DetailIcon} from './driver-detail-ui';
import {DriverFilePreview} from './driver-file-preview';
import {previewFormat} from './driver-file-preview-model';
import {intakeUi as ui} from './driver-intake-ui';
import type {OfficeForm,TextFieldKey} from './driver-model';

export function DriverPersonalProfile({form:f,driverId,disabled,readOnly,change,upload}:{form:OfficeForm;driverId:string;disabled:boolean;readOnly:boolean;change:(key:TextFieldKey,value:string)=>void;upload:(key:TextFieldKey,file:File)=>void}){
 const [preview,setPreview]=useState(false);
 const [avatar,setAvatar]=useState<{driverId:string;fileKey:string;uri:string}|null>(null);
 const [failedAvatar,setFailedAvatar]=useState('');
 const avatarKey=driverId+':'+f.avatarUrl;
 const avatarUri=avatar?.driverId===driverId&&avatar.fileKey===f.avatarUrl?avatar.uri:'';
 useEffect(()=>{
  if(Platform.OS!=='web'||!f.avatarUrl)return;
  const scope=new AbortController();let objectUrl='';
  void (async()=>{
   try{
    const blob=await officeFile(driverId,f.avatarUrl,scope.signal);
    const mime=previewFormat(new Uint8Array(await blob.slice(0,16).arrayBuffer()));
    if(scope.signal.aborted)return;
    if(!mime?.startsWith('image/'))throw Error('Invalid portrait image');
    objectUrl=URL.createObjectURL(new Blob([blob],{type:mime}));
    setAvatar({driverId,fileKey:f.avatarUrl,uri:objectUrl});setFailedAvatar('');
   }catch{if(!scope.signal.aborted)setFailedAvatar(avatarKey);}
  })();
  return()=>{scope.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[driverId,f.avatarUrl,avatarKey]);
 return <View style={ui.card}>
  <View style={ui.cardHeading}><DetailIcon name="user" size={26}/><View style={{flex:1,minWidth:0}}><Text accessibilityRole="header" aria-level={2} style={ui.cardTitle}>Hồ sơ cá nhân</Text><Text style={ui.description}>Thông tin đối chiếu với giấy tờ gốc do tài xế cung cấp.</Text></View></View>
  <View style={ui.grid}>
   <View style={ui.column}>
    <Field label="Họ và tên" required icon={<DetailIcon name="user" size={17} color="#61718B"/>} value={f.fullName} onChange={value=>change('fullName',value)} disabled={disabled} placeholder="Nhập họ và tên tài xế"/>
    <Field label="Số điện thoại" phone icon={<DetailIcon name="phone" size={17} color="#61718B"/>} value={f.phoneNumber} onChange={value=>change('phoneNumber',value)} disabled={disabled} placeholder="Ví dụ: 0901234567"/>
    <View style={s.genderField}><Text style={ui.label}>Giới tính<Text style={ui.required}> *</Text></Text><View style={s.options}>{[{label:'Nam',value:'1'},{label:'Nữ',value:'2'},{label:'Khác',value:'3'},{label:'Không khai báo',value:'0'}].map(item=><Pressable key={item.value} accessibilityRole="radio" accessibilityLabel={item.label} accessibilityState={{checked:f.gender===item.value,disabled}} aria-checked={f.gender===item.value} disabled={disabled} onPress={()=>change('gender',item.value)} style={[s.option,f.gender===item.value&&s.selected]}><View style={[s.radio,f.gender===item.value&&s.selectedRadio]}>{f.gender===item.value&&<View style={s.radioDot}/>}</View><Text style={[s.optionText,f.gender===item.value&&s.selectedText]}>{item.label}</Text></Pressable>)}</View></View>
   </View>
   <View style={ui.column}>
    <Field label="Ngày sinh" required date value={f.dateOfBirth} onChange={value=>change('dateOfBirth',value)} disabled={disabled}/>
    <Field label="Khu vực hoạt động" required icon={<DetailIcon name="map" size={17} color="#61718B"/>} value={f.operatingArea} onChange={value=>change('operatingArea',value)} disabled={disabled} placeholder="Nhập khu vực hoạt động"/>
   </View>
  </View>
  <View style={s.avatarField}>
   <Text style={ui.label}>Ảnh chân dung tài xế<Text style={ui.required}> *</Text></Text>
   <View style={s.avatarRow}>
    <View style={[s.upload,disabled&&s.disabled]}>
     {avatarUri&&failedAvatar!==avatarKey?<Image accessibilityLabel="Ảnh chân dung tài xế đã tải lên" source={{uri:avatarUri}} resizeMode="contain" style={{width:'100%',height:160}} onError={()=>setFailedAvatar(avatarKey)}/>:f.avatarUrl&&Platform.OS==='web'&&failedAvatar!==avatarKey?<ActivityIndicator accessibilityLabel="Đang tải ảnh chân dung" color="#0866FF"/>:<ImagePlus size={27} color="#0866FF" aria-hidden/>}<Text style={s.uploadTitle}>{f.avatarUrl?'Đã tải ảnh lên':readOnly?'Chưa có ảnh':'Tải ảnh lên'}</Text><Text style={s.uploadCopy}>{failedAvatar===avatarKey?'Chưa hiển thị được ảnh. Bấm Xem ảnh đã lưu để thử lại.':'JPG, PNG, WebP (tối đa 5 MB)'}</Text>
     {!readOnly&&Platform.OS==='web'&&<input type="file" aria-label="Tải ảnh chân dung tài xế" accept=".jpg,.jpeg,.png,.webp" disabled={disabled} onChange={event=>{const file=event.target.files?.[0];if(file)upload('avatarUrl',file);event.target.value='';}} style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:0,cursor:disabled?'default':'pointer'}}/>}
     {!readOnly&&Platform.OS!=='web'&&<Text style={s.uploadCopy}>Tải ảnh bằng trình duyệt.</Text>}
    </View>
    <View style={s.tips}>{['Ảnh rõ mặt, không đeo kính râm.','Nền sáng, không bị mờ.','Là ảnh chụp trực tiếp, không dùng ảnh giấy tờ.'].map(tip=><View key={tip} style={s.tip}><Check size={14} color="#13A03F" aria-hidden/><Text style={s.tipText}>{tip}</Text></View>)}</View>
   </View>
   {!!f.avatarUrl&&<Pressable accessibilityRole="button" onPress={()=>setPreview(true)} style={s.preview}><Text style={s.previewText}>Xem ảnh đã lưu</Text></Pressable>}
  </View>
  {preview&&<DriverFilePreview driverId={driverId} fileKey={f.avatarUrl} label="Ảnh chân dung tài xế" onClose={()=>setPreview(false)}/>}
 </View>;
}

const s=StyleSheet.create({genderField:{gap:7},options:{flexDirection:'row',flexWrap:'wrap',gap:8},option:{minHeight:34,paddingHorizontal:10,borderRadius:7,borderWidth:1,borderColor:'#D9E2EF',flexDirection:'row',alignItems:'center',gap:7},selected:{backgroundColor:'#EDF4FF',borderColor:'#5C94FF'},radio:{width:13,height:13,borderRadius:7,borderWidth:1,borderColor:'#95A2B6',alignItems:'center',justifyContent:'center'},selectedRadio:{borderColor:'#0866FF'},radioDot:{width:7,height:7,borderRadius:4,backgroundColor:'#0866FF'},optionText:{fontFamily:fonts.medium,fontSize:10,color:'#42536E'},selectedText:{color:'#0757FF'},avatarField:{gap:7},avatarRow:{flexDirection:'row',flexWrap:'wrap',gap:12},upload:{position:'relative',flexBasis:210,flexGrow:1,flexShrink:1,minWidth:0,minHeight:94,borderWidth:1,borderStyle:'dashed',borderColor:'#7CAAFF',borderRadius:9,backgroundColor:'#F0F6FF',alignItems:'center',justifyContent:'center',gap:5,padding:12},uploadTitle:{fontFamily:fonts.semibold,fontSize:11,color:'#253A5B'},uploadCopy:{fontFamily:fonts.regular,fontSize:9,lineHeight:15,color:'#73829A',textAlign:'center'},tips:{flexBasis:300,flexGrow:3,flexShrink:1,minWidth:0,justifyContent:'center',padding:12,gap:5,backgroundColor:'#F0F5FE',borderRadius:9},tip:{flexDirection:'row',gap:6,alignItems:'flex-start'},tipText:{flex:1,fontFamily:fonts.regular,fontSize:10,lineHeight:16,color:'#42546E'},preview:{alignSelf:'flex-start',minHeight:30,justifyContent:'center'},previewText:{fontFamily:fonts.semibold,fontSize:11,color:'#0866FF'},disabled:{opacity:.6}});
