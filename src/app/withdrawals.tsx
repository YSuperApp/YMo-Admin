import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {WithdrawalsWorkspace} from '../features/withdrawals/withdrawals-workspace';

export function generateMetadata():Metadata{return {title:'Yêu cầu rút tiền | YMo Admin'};}
export default function WithdrawalsScreen(){return <AuthGate><WithdrawalsWorkspace/></AuthGate>;}
