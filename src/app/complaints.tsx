import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {ServiceRequestWorkspace} from '../features/service-requests/service-request-workspace';
export function generateMetadata():Metadata{return {title:'Khiếu nại | YMo Admin'};}
export default function ComplaintsScreen(){return <AuthGate><ServiceRequestWorkspace type="complaint"/></AuthGate>;}
