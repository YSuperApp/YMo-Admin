import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {FinanceWorkspace} from '../features/finance/finance-workspace';

export function generateMetadata():Metadata{return {title:'Tài chính | YMo Admin'};}
export default function FinanceScreen(){return <AuthGate><FinanceWorkspace/></AuthGate>;}
