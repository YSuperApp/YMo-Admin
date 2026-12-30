import { LinearGradient } from 'expo-linear-gradient';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { navigation, navigationGroups, type Section } from '../../constants/dashboard';
import { colors, fonts } from '../../constants/theme';
import { Avatar, BrandMark, Icon, IconButton } from './primitives';
import { useAuth } from '../../contexts/auth-context';

type SidebarProps = { active: Section; onNavigate: (section: Section) => void; width: number };
export function Sidebar({ active, onNavigate, width }: SidebarProps) {
  const {session}=useAuth(); const user=session?.user;
  const visibleNavigation=navigation.filter(item=>user?.isSuperAdmin||(item.id==='drivers'?user?.permissions.includes('drivers.view'):item.id==='driver-registration'?user?.permissions.includes('drivers.office.register'):item.id==='consultation'?user?.permissions.includes('consultations.manage'):false));
  const groups=navigationGroups.map(group=>({...group,items:visibleNavigation.filter(item=>group.sections.includes(item.id))})).filter(group=>group.items.length>0);
  return <View style={[s.sidebar, { width }]}>
    <View style={s.brand}><BrandMark /><View><Text style={s.brandName}>YMo</Text><View style={s.adminTag}><Text style={s.adminText}>Admin</Text></View></View></View>
    <ScrollView contentContainerStyle={s.navigation} showsVerticalScrollIndicator={false}>{groups.map((group,index)=><View key={group.id} style={[s.navGroup,index>0&&s.navGroupSeparated]}>
     <Text accessibilityRole="header" aria-level={2} style={s.groupTitle}>{group.title}</Text>
     {group.items.map(item => <Pressable accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{ selected: active === item.id }} aria-pressed={active === item.id} key={item.id} onPress={() => onNavigate(item.id)} style={({ pressed, hovered }) => [s.navItem, active === item.id && s.navActive, hovered && active !== item.id && s.navHovered, pressed && { opacity: .7 }]}>
      <Icon name={item.icon} color={active === item.id ? '#FFFFFF' : '#C6CCE8'} size={20} /><Text style={[s.navLabel, width < 200 && { fontSize: 9.5 }, active === item.id && s.navLabelActive]}>{item.title}</Text>{item.expandable && <Icon name="chevron" size={13} color="#969EC6" />}
    </Pressable>)}
    </View>)}</ScrollView>
    <View pointerEvents="none" style={s.sidebarArt}><LinearGradient colors={['#4930BC', '#252876']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={s.waveOne} /><View style={s.waveTwo} /></View>
  </View>;
}
export function MobileSidebar({ open, onClose, ...props }: SidebarProps & { open: boolean; onClose: () => void }) {
  return <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}><View style={s.drawerOverlay}><Pressable accessibilityRole="button" accessibilityLabel="Đóng menu" onPress={onClose} style={StyleSheet.absoluteFill} /><Sidebar {...props} /><View style={s.drawerClose}><IconButton name="close" label="Đóng menu điều hướng" onPress={onClose} /></View></View></Modal>;
}

export function AdminHeader({ onMenu, onNotifications, onAccount, unread, name, role }: { onMenu: () => void; onNotifications?: () => void; onAccount: () => void; unread: boolean; name: string; role: string }) {
  const screenWidth = useWindowDimensions().width;
  return <View style={[s.header, screenWidth >= 1024 && screenWidth < 1280 && { height: 46 }]}><IconButton name="menu" label="Đóng mở thanh điều hướng" onPress={onMenu} /><View style={s.headerRight}>
    {screenWidth>=600&&<View style={s.sampleTag}><View style={s.sampleDot} /><Text style={s.sampleText}>YMo Admin</Text></View>}
    {onNotifications&&<IconButton name="bell" label="Thông báo" onPress={onNotifications} dot={unread} />}
    <Pressable accessibilityRole="button" accessibilityLabel="Tài khoản quản trị viên" onPress={onAccount} style={({ pressed }) => [s.account, pressed && { opacity: .65 }]}><Avatar name={name} size={32} index={1} /><View style={screenWidth<600?{maxWidth:120}:undefined}><Text numberOfLines={1} style={s.accountName}>{name}</Text><Text numberOfLines={1} style={s.accountRole}>{role}</Text></View><Icon name="chevron" size={15} /></Pressable>
  </View></View>;
}

const s = StyleSheet.create({
  sidebar: { height: '100%', backgroundColor: colors.navy, overflow: 'hidden' }, brand: { height: 112, paddingHorizontal: 26, flexDirection: 'row', alignItems: 'center', gap: 12 }, brandName: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 27, lineHeight: 35 }, adminTag: { backgroundColor: '#FFFFFF1C', alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 2, borderRadius: 6 }, adminText: { fontFamily: fonts.regular, color: '#FFFFFF', fontSize: 10 },
  navigation: { paddingHorizontal: 14, paddingBottom: 150, gap: 14 }, navGroup:{gap:4},navGroupSeparated:{paddingTop:12,borderTopWidth:1,borderTopColor:'#FFFFFF12'},groupTitle:{fontFamily:fonts.semibold,fontSize:9,lineHeight:16,letterSpacing:1,textTransform:'uppercase',color:'#98A3C4',paddingHorizontal:13,paddingBottom:3},navItem: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 13, borderRadius: 8 }, navLabel: { color: '#E0E3F7', fontFamily: fonts.medium, fontSize: 10.5, flex: 1 }, navLabelActive: { color: '#FFFFFF', fontFamily: fonts.semibold }, navActive: { backgroundColor: '#5935CD', boxShadow: '0 4px 18px #4F2DBD33' }, navHovered: { backgroundColor: '#FFFFFF0D' },
  sidebarArt: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 140, overflow: 'hidden' }, waveOne: { width: 350, height: 200, borderRadius: 110, position: 'absolute', left: 20, top: 55, transform: [{ rotate: '-28deg' }] }, waveTwo: { width: 340, height: 160, backgroundColor: '#33269D77', borderRadius: 150, position: 'absolute', left: -135, top: 58, transform: [{ rotate: '17deg' }] },
  header: { height: 60, borderBottomWidth: 1, borderBottomColor: '#EBEAF7', backgroundColor: '#FFFFFFE8', paddingHorizontal: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, headerRight: { flexDirection: 'row', gap: 10, alignItems: 'center' }, sampleTag: { flexDirection: 'row', alignItems: 'center', gap: 5 }, sampleDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#A09AB8' }, sampleText: { color: '#8D8CA6', fontFamily: fonts.regular, fontSize: 9 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44 }, accountName: { fontFamily: fonts.bold, fontSize: 11, color: colors.ink }, accountRole: { color: colors.muted, fontFamily: fonts.regular, fontSize: 9, marginTop: 2 },
  drawerOverlay: { flex: 1, flexDirection: 'row', backgroundColor: '#080E2A88' }, drawerClose: { backgroundColor: '#FFFFFF', borderRadius: 12, margin: 12, alignSelf: 'flex-start' },
});
