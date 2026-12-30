import {useLocalSearchParams} from 'expo-router';
import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../../components/auth/auth-gate';
import {WithdrawalDetailsWorkspace} from '../../features/withdrawals/withdrawal-details-workspace';

export function generateMetadata():Metadata{return {title:'Chi tiết yêu cầu rút tiền | YMo Admin'};}
export default function WithdrawalDetailsScreen(){const {id}=useLocalSearchParams<{id:string}>();return <AuthGate><WithdrawalDetailsWorkspace key={id} id={id}/></AuthGate>;}
