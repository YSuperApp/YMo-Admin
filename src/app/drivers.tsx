import {DriverWorkspace} from '../features/drivers/driver-workspace';
import type {Metadata} from 'expo-router/server';
export function generateMetadata():Metadata{return {title:'Quản lý tài xế | YMo Admin'};}
export default function DriversScreen(){return <DriverWorkspace registration={false}/>;}
