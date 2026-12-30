import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {PlatformFeeWorkspace} from '../features/platform-fee/platform-fee-workspace';

export function generateMetadata():Metadata{return {title:'Phí nền tảng | YMo Admin'};}
export default function PlatformFeeScreen(){return <AuthGate><PlatformFeeWorkspace/></AuthGate>;}
