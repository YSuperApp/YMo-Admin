import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {ServiceRequestWorkspace} from '../features/service-requests/service-request-workspace';
export function generateMetadata():Metadata{return {title:'Hỗ trợ | YMo Admin'};}
export default function SupportScreen(){return <AuthGate><ServiceRequestWorkspace type="support"/></AuthGate>;}
