import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Bell from 'lucide-react-native/icons/bell';
import Bike from 'lucide-react-native/icons/bike';
import BriefcaseBusiness from 'lucide-react-native/icons/briefcase-business';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CarFront from 'lucide-react-native/icons/car-front';
import ChartNoAxesCombined from 'lucide-react-native/icons/chart-no-axes-combined';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleHelp from 'lucide-react-native/icons/circle-help';
import MessageSquareWarning from 'lucide-react-native/icons/message-square-warning';
import MessagesSquare from 'lucide-react-native/icons/messages-square';
import Coins from 'lucide-react-native/icons/coins';
import House from 'lucide-react-native/icons/house';
import Menu from 'lucide-react-native/icons/menu';
import Search from 'lucide-react-native/icons/search';
import Settings from 'lucide-react-native/icons/settings';
import TicketPercent from 'lucide-react-native/icons/ticket-percent';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import UserRound from 'lucide-react-native/icons/user-round';
import UsersRound from 'lucide-react-native/icons/users-round';
import Wallet from 'lucide-react-native/icons/wallet';
import X from 'lucide-react-native/icons/x';
import Mail from 'lucide-react-native/icons/mail';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import LogIn from 'lucide-react-native/icons/log-in';
import type { PropsWithChildren } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { statusLabels, type TripStatus } from '../../constants/dashboard';
import { colors, fonts } from '../../constants/theme';

const icons = { home: House, bag: BriefcaseBusiness, driver: UserRound, users: UsersRound, finance: Wallet, ticket: TicketPercent, support: CircleHelp, complaints: MessageSquareWarning, consultation: MessagesSquare, chart: ChartNoAxesCombined, settings: Settings, menu: Menu, bell: Bell, chevron: ChevronDown, right: ChevronRight, arrow: ArrowRight, up: ArrowUp, car: CarFront, bike: Bike, coins: Coins, calendar: CalendarDays, check: Check, warning: TriangleAlert, close: X, search: Search, mail: Mail, lock: LockKeyhole, eye: Eye, eyeOff: EyeOff, login: LogIn };
export type IconName = keyof typeof icons;
export function Icon({ name, size = 20, color = colors.ink, strokeWidth = 1.8 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  const Component = icons[name];
  return <Component size={size} color={color} strokeWidth={strokeWidth} accessible={Platform.OS === 'web' ? undefined : false} aria-hidden={Platform.OS === 'web' ? true : undefined} />;
}

export function BrandMark({ size = 51 }: { size?: number }) {
  return <Svg width={size} height={size * .94} viewBox="0 0 100 94" aria-hidden>
    <Defs><LinearGradient id="brandBlue" x1="0" y1="0" x2="1" y2="1"><Stop stopColor="#00C6F7" /><Stop offset="1" stopColor="#0046F2" /></LinearGradient><LinearGradient id="brandWarm" x1=".8" y1="0" x2=".2" y2="1"><Stop stopColor="#FFD33B" /><Stop offset=".43" stopColor="#FF7635" /><Stop offset=".7" stopColor="#D805E5" /><Stop offset="1" stopColor="#6424FF" /></LinearGradient><LinearGradient id="brandOrbit"><Stop stopColor="#00C8FF" /><Stop offset="1" stopColor="#982DFF" /></LinearGradient></Defs>
    <Path d="M11 12Q7 5 16 5H33Q38 5 41 11L63 45 43 68Z" fill="url(#brandBlue)" /><Path d="M66 8Q68 5 74 5H91Q98 5 94 12L48 85Q46 89 40 89H23Q17 89 21 81Z" fill="url(#brandWarm)" />
    <Path d="M17 54C-8 71 9 88 54 73C73 67 89 55 82 48C102 60 68 82 30 86C-7 90-7 68 17 54Z" fill="url(#brandOrbit)" /><Path d="m87 29 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#FFD247" />
  </Svg>;
}

export function Avatar({ name, size = 22, index = 0 }: { name: string; size?: number; index?: number }) {
  const palette = ['#DBE8FF', '#E8DFFF', '#FFE6D7', '#D6EEEB', '#FBE0EE'];
  const initials = name.split(' ').slice(-2).map(word => word[0]).join('');
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: palette[index % palette.length], alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Text style={{ fontFamily: fonts.bold, fontSize: size * .32, color: '#505193' }}>{initials}</Text></View>;
}

export function IconButton({ name, label, onPress, dot = false }: { name: IconName; label: string; onPress: () => void; dot?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ hovered, pressed }) => [s.iconButton, hovered && s.hover, pressed && s.pressed]}><Icon name={name} size={21} />{dot && <View style={s.dot} />}</Pressable>;
}
export function Card({ title, action, children, style }: PropsWithChildren<{ title: string; action?: { label: string; onPress: () => void }; style?: StyleProp<ViewStyle> }>) {
  const { width } = useWindowDimensions(); const dense = width >= 1024 && width < 1280;
  return <View style={[s.card, style, dense && { padding: 12 }]}><View style={[s.cardHeading, dense && { marginBottom: 10 }]}><Text accessibilityRole="header" style={[s.cardTitle, dense && { fontSize: 12 }]}>{title}</Text>{action && <Pressable accessibilityRole="button" onPress={action.onPress} style={s.action}><Text style={s.actionText}>{action.label}</Text><Icon name="arrow" size={14} color={colors.primary} /></Pressable>}</View>{children}</View>;
}
export function StatusBadge({ status }: { status: TripStatus }) {
  const failed = status === 'cancelled' || status === 'unmatched';
  const color = failed ? '#D3415D' : status === 'completed' ? '#0A9C5B' : status === 'ongoing' ? '#1265FF' : '#F08A08';
  const bg = failed ? '#FFE6EC' : status === 'completed' ? '#DEF6E9' : status === 'ongoing' ? '#E5EFFF' : '#FFF1D8';
  return <View style={[s.status, { backgroundColor: bg }]}><Text numberOfLines={1} style={[s.statusText, { color }]}>{statusLabels[status]}</Text></View>;
}
const s = StyleSheet.create({
  iconButton: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, hover: { backgroundColor: '#F2F0FF' }, pressed: { opacity: .65 }, dot: { position: 'absolute', top: 8, right: 9, backgroundColor: '#FF446A', width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: '#FFFFFF' },
  card: { borderRadius: 14, backgroundColor: colors.surface, padding: 18, boxShadow: '0 4px 15px #1C1E5B06', borderWidth: 1, borderColor: '#FFFFFF' }, cardHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }, cardTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink, flexShrink: 1 }, action: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 28 }, actionText: { color: colors.primary, fontFamily: fonts.semibold, fontSize: 10 },
  status: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 14 }, statusText: { fontFamily: fonts.semibold, fontSize: 10 },
});
