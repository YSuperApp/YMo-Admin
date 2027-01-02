import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {FareRatesWorkspace} from '../features/fare-rates/fare-rates-workspace';

export function generateMetadata():Metadata{return {title:'Bảng giá cước | YMo Admin'};}
export default function FareRatesScreen(){return <AuthGate><FareRatesWorkspace/></AuthGate>;}
