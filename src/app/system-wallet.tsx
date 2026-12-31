import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {SystemWalletWorkspace} from '../features/system-wallet/system-wallet-workspace';

export function generateMetadata():Metadata{return {title:'Ví admin | YMo Admin'};}
export default function SystemWalletScreen(){return <AuthGate><SystemWalletWorkspace/></AuthGate>;}
