import type {Metadata} from 'expo-router/server';
import {AuthGate} from '../components/auth/auth-gate';
import {TripsWorkspace} from '../features/trips/trips-workspace';

export function generateMetadata():Metadata{return {title:'Chuyến xe | YMo Admin'};}
export default function TripsScreen(){return <AuthGate><TripsWorkspace/></AuthGate>;}
