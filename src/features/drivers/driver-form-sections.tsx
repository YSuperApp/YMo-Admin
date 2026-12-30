import {Text,View} from 'react-native';
import {Button,Check,Choices,Field,FileField,Section,driverUi as ui} from './driver-controls';
import type {OfficeForm,TextFieldKey} from './driver-model';
import {DriverPersonalProfile} from './driver-personal-profile';
import {DriverBankSection} from './driver-bank-section';

type Props={step:number;form:OfficeForm;driverId:string;disabled:boolean;readOnly:boolean;change:(key:TextFieldKey,value:string)=>void;setVehicle:(value:number)=>void;acceptContract:()=>void;upload:(key:TextFieldKey,file:File)=>void};
export function DriverFormSections({step,form:f,driverId,disabled,readOnly,change,setVehicle,acceptContract,upload}:Props){
 const fields=(items:[TextFieldKey,string,boolean?][])=> <View style={ui.grid}>{items.map(([key,label,date])=><View key={key} style={ui.column}><Field label={label} value={f[key]} onChange={value=>change(key,value)} disabled={disabled} date={date}/></View>)}</View>;
 const files=(items:[TextFieldKey,string][])=> <View style={ui.grid}>{items.map(([key,label])=><View key={key} style={ui.column}><FileField label={label} fileKey={f[key]} driverId={driverId} disabled={disabled} readOnly={readOnly} onPick={file=>upload(key,file)}/></View>)}</View>;
 if(step===0)return <DriverPersonalProfile form={f} driverId={driverId} disabled={disabled} readOnly={readOnly} change={change} upload={upload}/>;
 if(step===3)return <DriverBankSection form={f} disabled={disabled} readOnly={readOnly} change={change}/>;
 if(step===1)return <Section title="Phương tiện đăng ký" description="Mỗi tài xế đăng ký một phương tiện sử dụng để nhận chuyến.">
  <Choices radio label="Loại phương tiện" value={String(f.vehicleType)} options={[{label:'Xe máy',value:'1'},{label:'Ô tô',value:'2'}]} onChange={value=>setVehicle(Number(value))} disabled={disabled}/>
  {fields([['brand','Hãng / dòng xe'],['color','Màu xe'],['licensePlate','Biển số xe']])}
  {f.vehicleType===2?<Choices radio label="Số chỗ phục vụ" value={f.seatCount} options={[{label:'Ô tô 4 chỗ',value:'4'},{label:'Ô tô 7 chỗ',value:'7'}]} onChange={value=>change('seatCount',value)} disabled={disabled}/>:<Text style={ui.muted}>Dịch vụ YMo Bike · Xe máy</Text>}
 </Section>;
 if(step===2)return <>
  <Section title="Căn cước công dân" description="Nhập thông tin trên giấy tờ và tải ảnh hai mặt rõ nét.">
   {!readOnly&&<View style={ui.actions}><Button secondary label="Lấy họ tên, ngày sinh từ hồ sơ" disabled={disabled} onPress={()=>{change('identityName',f.fullName);change('identityBirth',f.dateOfBirth);}}/></View>}
   {fields([['identityNumber','Số căn cước'],['identityName','Họ tên trên căn cước'],['identityBirth','Ngày sinh trên căn cước',true],['address','Địa chỉ thường trú'],['identityIssued','Ngày cấp căn cước',true],['identityExpiry','Ngày hết hạn căn cước',true]])}
   {files([['identityFront','Căn cước — mặt trước'],['identityBack','Căn cước — mặt sau']])}
  </Section>
  <Section title="Giấy phép lái xe">
   {fields([['licenseNumber','Số giấy phép lái xe'],['licenseClass','Hạng bằng lái'],['licenseIssued','Ngày cấp bằng lái',true],['licenseExpiry','Ngày hết hạn bằng lái',true]])}
   {files([['licenseFront','Bằng lái — mặt trước'],['licenseBack','Bằng lái — mặt sau']])}
  </Section>
  <Section title="Đăng ký phương tiện">
   {!readOnly&&<View style={ui.actions}><Button secondary label="Lấy biển số và chủ xe từ hồ sơ" disabled={disabled} onPress={()=>{change('regLicensePlate',f.licensePlate);change('ownerName',f.fullName);}}/></View>}
   {fields([['registrationNumber','Số giấy đăng ký'],['ownerName','Họ tên chủ phương tiện'],['regLicensePlate','Biển số trên đăng ký'],['engineNumber','Số máy'],['chassisNumber','Số khung'],['registrationIssued','Ngày cấp đăng ký',true]])}
   {files([['registrationFront','Đăng ký xe — mặt trước'],['registrationBack','Đăng ký xe — mặt sau']])}
  </Section>
  {f.vehicleType===2&&<Section title="Đăng kiểm ô tô">
   {fields([['inspectionNumber','Số giấy chứng nhận đăng kiểm'],['inspectionDate','Ngày kiểm định',true],['inspectionExpiry','Ngày hết hạn đăng kiểm',true]])}
   {files([['inspectionFile','Giấy chứng nhận đăng kiểm']])}
  </Section>}
 </>;
 return <>
  <Section title="Thông tin hợp đồng" description="Nhập số hợp đồng, ngày ký và tải lên bản hợp đồng đã ký.">
   {fields([['contractNumber','Số hợp đồng'],['contractSignedDate','Ngày ký hợp đồng',true]])}
   <Text style={ui.muted}>Phiên bản hợp đồng: {f.contractVersion}</Text>
  </Section>
  <Section title="Lưu hợp đồng đã ký" description="Sau khi hai bên ký, tải lên bản scan hoặc ảnh hợp đồng đầy đủ.">
   {files([['contractFile','Bản hợp đồng đã ký']])}
   <Check label="Đã nhận hợp đồng có chữ ký của hai bên" checked={f.contractAccepted} onChange={acceptContract} disabled={disabled}/>
  </Section>
 </>;
}
