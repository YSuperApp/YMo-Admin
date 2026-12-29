import {DriverWorkspace} from '../features/drivers/driver-workspace';
import type {Metadata} from 'expo-router/server';
export function generateMetadata():Metadata{return {title:'Tạo mới tài xế | YMo Admin'};}
export default function DriverRegistrationScreen(){return <DriverWorkspace registration/>;}
