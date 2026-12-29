import type {ReactNode} from 'react';
import {StyleSheet,Text,View} from 'react-native';
import House from 'lucide-react-native/icons/house';
import UserRound from 'lucide-react-native/icons/user-round';
import CarFront from 'lucide-react-native/icons/car-front';
import Bike from 'lucide-react-native/icons/bike';
import FileText from 'lucide-react-native/icons/file-text';
import Wallet from 'lucide-react-native/icons/wallet';
import History from 'lucide-react-native/icons/history';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Settings from 'lucide-react-native/icons/settings';
import Clock from 'lucide-react-native/icons/clock';
import Star from 'lucide-react-native/icons/star';
import ChartNoAxesCombined from 'lucide-react-native/icons/chart-no-axes-combined';
import Mail from 'lucide-react-native/icons/mail';
import Phone from 'lucide-react-native/icons/phone';
import MapPin from 'lucide-react-native/icons/map-pin';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Copy from 'lucide-react-native/icons/copy';
import Pencil from 'lucide-react-native/icons/pencil';
import Pause from 'lucide-react-native/icons/pause';
import Ban from 'lucide-react-native/icons/ban';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Save from 'lucide-react-native/icons/save';
import {fonts} from '../../constants/theme';
import {tableBlue} from './driver-table-controls';

export const detailIcons={home:House,user:UserRound,car:CarFront,bike:Bike,file:FileText,wallet:Wallet,history:History,note:NotebookPen,settings:Settings,clock:Clock,star:Star,chart:ChartNoAxesCombined,mail:Mail,phone:Phone,map:MapPin,calendar:CalendarDays,copy:Copy,pencil:Pencil,pause:Pause,ban:Ban,right:ChevronRight,save:Save};
export type DetailIconName=keyof typeof detailIcons;
export function DetailIcon({name,size=20,color=tableBlue}:{name:DetailIconName;size?:number;color?:string}){const Icon=detailIcons[name];return <Icon size={size} color={color} strokeWidth={1.8} aria-hidden/>;}
export function DetailCard({title,icon,children}:{title:string;icon:DetailIconName;children:ReactNode}){return <View style={detailUi.card}><View style={detailUi.cardHeading}><DetailIcon name={icon}/><Text accessibilityRole="header" aria-level={2} style={detailUi.cardTitle}>{title}</Text></View>{children}</View>;}
export function DetailField({label,value,icon}:{label:string;value:string;icon:DetailIconName}){return <View style={detailUi.field}><DetailIcon name={icon} size={20}/><View style={detailUi.fieldCopy}><Text style={detailUi.label}>{label}</Text><Text selectable style={detailUi.value}>{value}</Text></View></View>;}
export const detailUi=StyleSheet.create({card:{borderWidth:1,borderColor:'#DCE9FF',borderRadius:14,backgroundColor:'#FFFFFF',padding:16,gap:12,boxShadow:'0 2px 5px #0B64F008'},cardHeading:{flexDirection:'row',alignItems:'center',gap:8},cardTitle:{fontFamily:fonts.bold,fontSize:15,color:'#192D56',flexShrink:1},grid:{flexDirection:'row',flexWrap:'wrap',gap:10},field:{flexDirection:'row',gap:10,alignItems:'flex-start',flexBasis:'30%',flexGrow:1,minWidth:130,backgroundColor:'#F1F6FF',padding:12,borderRadius:10},fieldCopy:{flex:1,minWidth:0,gap:5},label:{fontFamily:fonts.medium,fontSize:10,color:'#344B70',lineHeight:15},value:{fontFamily:fonts.semibold,fontSize:12,color:'#233B61',lineHeight:19},muted:{fontFamily:fonts.regular,fontSize:11,color:'#7C8BA2',lineHeight:18},actions:{flexDirection:'row',alignItems:'center',gap:9,flexWrap:'wrap'},error:{padding:12,borderRadius:8,backgroundColor:'#FFF0F3',fontFamily:fonts.regular,fontSize:12,color:'#BF3C56',lineHeight:19},notice:{padding:12,borderRadius:8,backgroundColor:'#EAF4FF',fontFamily:fonts.regular,fontSize:12,color:'#2161B9',lineHeight:19}});
