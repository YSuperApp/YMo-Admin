import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {ConsultationWorkspace} from '../features/consultations/consultation-workspace';

export function generateMetadata():Metadata{return {title:'Tư vấn tài xế | YMo Admin'};}
export default function ConsultationScreen(){return <AuthGate><ConsultationWorkspace/></AuthGate>;}
