import type { Metadata } from 'expo-router/server';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityCard, PendingCard, queueItems } from '../components/dashboard/activity-cards';
import { AdminHeader, MobileSidebar, Sidebar } from '../components/dashboard/admin-shell';
import { DetailNote, DetailPanel, DetailRow } from '../components/dashboard/detail-panel';
import { MetricCards } from '../components/dashboard/metric-cards';
import { Avatar, Icon, StatusBadge } from '../components/dashboard/primitives';
import { RevenueChart } from '../components/dashboard/revenue-chart';
import { ServiceChart } from '../components/dashboard/service-chart';
import { TripsTable } from '../components/dashboard/trips-table';
import { navigation, rangeLabels, type Range, type Section, type Trip } from '../constants/dashboard';
import { colors, fonts } from '../constants/theme';
import { formatMoney, formatNumber } from '../utils/dashboard';
import { AuthGate } from '../components/auth/auth-gate';
import { useAuth } from '../contexts/auth-context';
import { useAdminOverview } from '../hooks/use-admin-overview';

type Panel = { kind: 'account' | 'notifications' } | { kind: 'trip'; trip: Trip } | { kind: 'pending' | 'activity'; id: string } | { kind: 'section'; section: Section } | { kind: 'metric'; index: number };
const metricLabels = ['Tổng chuyến xe', 'Tài xế đang hoạt động', 'Khách hàng hoạt động', 'Doanh thu nền tảng'];
export function generateMetadata(): Metadata { return { title: 'Tổng quan | YMo Admin', description: 'Không gian quản trị vận hành và theo dõi dịch vụ YMo.' }; }

export default function DashboardScreen() {
  const {section} = useLocalSearchParams<{section?:string}>();
  if(section==='finance')return <AuthGate><Redirect href="/finance"/></AuthGate>;
  if(section==='fare-rates')return <AuthGate><Redirect href="/fare-rates"/></AuthGate>;
  if(section==='support'||section==='complaints')return <AuthGate><Redirect href={section==='support'?'/support':'/complaints'}/></AuthGate>;
  return <AuthGate>{section==='system-wallet'?<Redirect href="/system-wallet"/>:section==='trips'?<Redirect href="/trips"/>:section==='consultation'?<Redirect href="/consultation"/>:section==='platform-fee'?<Redirect href="/platform-fee"/>:section==='withdrawals'?<Redirect href="/withdrawals"/>:<DashboardContent key={section??'overview'} requestedSection={section}/>}</AuthGate>;
}

function DashboardContent({requestedSection}:{requestedSection?:string}) {
  const { session, logout } = useAuth(); const user = session?.user;
  const [loggingOut, setLoggingOut] = useState(false); const [logoutError, setLogoutError] = useState('');
  const { width } = useWindowDimensions(); const desktop = width >= 1024; const compact = width < 600;
  const [collapsed, setCollapsed] = useState(false); const [drawer, setDrawer] = useState(false);
  const [range, setRange] = useState<Range>('today'); const [dateOpen, setDateOpen] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(() => {
    if(requestedSection==='account'||requestedSection==='notifications')return {kind:requestedSection};
    if(requestedSection&&requestedSection!=='overview'&&navigation.some(item=>item.id===requestedSection))return {kind:'section',section:requestedSection as Section};
    return null;
  }); const [seen, setSeen] = useState(false);
  const { data, loading, error, reload } = useAdminOverview(range);
  const active = panel?.kind === 'section' ? panel.section : 'overview';
  const pending = data ? queueItems(data.queues) : [];
  const activities = data?.activities ?? [];
  const statuses: Record<string, Trip['status']> = { Completed: 'completed', InProgress: 'ongoing', Assigned: 'picking-up', Searching: 'searching', Arrived: 'arrived', Cancelled: 'cancelled', Unmatched: 'unmatched', PendingDispatch: 'pending-dispatch' };
  const trips: Trip[] = (data?.recentTrips ?? []).map(trip => ({
    id: trip.code || trip.id, service: trip.service === 'bike' ? 'YMo Bike' : 'YMo Car', driver: trip.driver, customer: trip.customer,
    fare: trip.fare, status: statuses[trip.status] ?? 'unknown', time: new Date(trip.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }), from: trip.pickup, to: trip.destination,
  }));
  function navigate(section: Section) {
    if(section==='finance'){router.push('/finance');return;}
    if(section==='system-wallet'){router.push('/system-wallet');return;}
    setDrawer(false); setDateOpen(false);
    if(section==='support'||section==='complaints'){router.push(section==='support'?'/support':'/complaints');return;}
    if(section==='trips'){router.push('/trips');return;}
    if(section==='consultation'){router.push('/consultation');return;}
    if(section==='platform-fee'){router.push('/platform-fee');return;}
    if(section==='fare-rates'){router.push('/fare-rates');return;}
    if(section==='withdrawals'){router.push('/withdrawals');return;}
    if(section==='drivers'){router.push('/drivers');return;}
    if(section==='driver-registration'){router.push('/driver-registration');return;}
    setPanel(section === 'overview' ? null : { kind: 'section', section });
  }
  async function signOut() {
    if (loggingOut) return;
    setLoggingOut(true); setLogoutError('');
    try { await logout(); setPanel(null); router.replace('/login'); }
    catch (failure) { setLogoutError(failure instanceof Error ? failure.message : 'Không thể đăng xuất. Vui lòng thử lại.'); }
    finally { setLoggingOut(false); }
  }
  if (!user) return null;
  const title = panel === null ? null : panel.kind === 'trip' ? `Chuyến xe #${panel.trip.id}` : panel.kind === 'account' ? 'Tài khoản quản trị' : panel.kind === 'notifications' ? 'Hoạt động trong kỳ' : panel.kind === 'metric' ? metricLabels[panel.index] : panel.kind === 'section' ? navigation.find(item => item.id === panel.section)?.title ?? '' : panel.kind === 'pending' ? pending.find(item => item.id === panel.id)?.title ?? '' : 'Chi tiết hoạt động';
  const metricValues = data ? [data.metrics.trips, data.metrics.activeDrivers, data.metrics.activeCustomers, data.metrics.platformRevenue] : [];
  const metricDescriptions = ['Số chuyến được tạo trong khoảng thời gian đã chọn, gồm mọi trạng thái.', 'Tài xế có trạng thái hoạt động, đang online và có phiên chạy đang mở tại thời điểm tải dữ liệu.', 'Số khách có chuyến được tạo trong kỳ; mỗi tài khoản chỉ tính một lần.', 'Tổng hoa hồng đã thanh toán và đối soát trong kỳ, theo thời điểm đối soát.'];
  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={s.screen}>
    <View style={s.shell}>
      {desktop && !collapsed && <Sidebar active={active} onNavigate={navigate} width={width >= 1280 ? 224 : 184} />}
      <View style={s.workspace}>
        <AdminHeader name={user.fullName || user.email} role={user.roleName} unread={!seen && activities.length > 0} onMenu={() => desktop ? setCollapsed(!collapsed) : setDrawer(true)} onNotifications={() => { setDateOpen(false); setSeen(true); setPanel({ kind: 'notifications' }); }} onAccount={() => { setDateOpen(false); setPanel({ kind: 'account' }); }} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, width < 1280 && s.tightContent]}>
          <View style={[s.welcome, compact && s.mobileWelcome]}>
            <View style={s.welcomeCopy}><Text accessibilityRole="header" style={[s.welcomeTitle, compact && s.mobileTitle]}>Xin chào, {user.fullName || 'Quản trị viên'} <Text style={s.wave}>👋</Text></Text><Text style={s.welcomeSubtitle}>Tổng quan vận hành YMo · Giờ Việt Nam</Text></View>
            <View style={{ flexDirection: 'row', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Làm mới tổng quan" disabled={loading} onPress={() => { setPanel(null); reload(); }} style={s.dateButton}><Text style={s.dateText}>Làm mới</Text></Pressable>
              <View style={s.dateArea}><Pressable accessibilityRole="button" accessibilityLabel="Chọn khoảng thời gian" accessibilityState={{ expanded: dateOpen }} onPress={() => setDateOpen(!dateOpen)} style={s.dateButton}><Icon name="calendar" size={17} color="#454A71" /><Text style={s.dateText}>{rangeLabels[range]}</Text><Icon name="chevron" size={15} color="#454A71" /></Pressable>{dateOpen && <View style={[s.dateMenu, compact && { left: 0, right: 'auto' }]}>{(['today', 'week', 'month'] as const).map(option => <Pressable accessibilityRole="button" accessibilityState={{ selected: range === option }} key={option} onPress={() => { setRange(option); setDateOpen(false); setPanel(null); }} style={[s.dateOption, range === option && { backgroundColor: '#F1EAFF' }]}><Text style={s.dateOptionText}>{rangeLabels[option]}</Text>{range === option && <Icon name="check" size={15} color={colors.primary} />}</Pressable>)}</View>}</View>
            </View>
          </View>
          {loading && <View style={{ padding: 45, alignItems: 'center', gap: 15 }}><ActivityIndicator color={colors.primary} /><Text style={s.welcomeSubtitle}>Đang tải tổng quan...</Text></View>}
          {!loading && !!error && <View accessibilityRole="alert" style={{ padding: 24, gap: 12, backgroundColor: '#FFFFFF', borderRadius: 14 }}><Text style={s.welcomeSubtitle}>{error}</Text><Pressable accessibilityRole="button" onPress={reload} style={s.dateButton}><Text style={s.dateText}>Thử lại</Text></Pressable></View>}
          {!loading && !error && data && <>
            <MetricCards data={data.metrics} range={range} onSelect={index => { setDateOpen(false); setPanel({ kind: 'metric', index }); }} />
            <View style={[s.columns, !desktop && s.columnsStack]}>
              <View style={s.mainColumn}><View style={[s.charts, width < 768 && s.chartsStack]}><RevenueChart key={range} data={data.chart} /><ServiceChart key={`service-${range}`} data={data.services} /></View><TripsTable trips={trips} onSelect={trip => setPanel({ kind: 'trip', trip })} onViewAll={() => router.push('/trips')} /></View>
              <View style={[s.rail, desktop ? { width: width >= 1280 ? 266 : 222 } : width >= 600 ? s.tabletRail : s.mobileRail]}><View style={!desktop && width >= 600 ? s.flex : undefined}><PendingCard data={data.queues} onSelect={id => id === 'withdrawal' ? router.push('/withdrawals') : setPanel({ kind: 'pending', id })} /></View><View style={!desktop && width >= 600 ? s.flex : undefined}><ActivityCard data={activities} onSelect={id => setPanel({ kind: 'activity', id })} /></View></View>
            </View>
            <Text style={s.footer}>{data.fromDate} – {data.toDate} · Cập nhật {new Date(data.generatedAt).toLocaleString('vi-VN', { timeZone: data.timeZone })}</Text>
          </>}
        </ScrollView>
      </View>
    </View>
    {!desktop && <MobileSidebar open={drawer} onClose={() => setDrawer(false)} active={active} onNavigate={navigate} width={250} />}
    <DetailPanel title={title} subtitle={panel?.kind === 'account' ? 'Tài khoản đang đăng nhập' : 'YMo Admin · Tổng quan'} onClose={() => setPanel(null)}>
      {panel?.kind === 'trip' && <><StatusBadge status={panel.trip.status} /><DetailRow label="Dịch vụ" value={panel.trip.service} /><DetailRow label="Tài xế" value={panel.trip.driver} /><DetailRow label="Khách hàng" value={panel.trip.customer} /><DetailRow label="Điểm đón" value={panel.trip.from} /><DetailRow label="Điểm đến" value={panel.trip.to} /><DetailRow label="Cước phí" value={panel.trip.fare === null ? 'Chưa có dữ liệu' : formatMoney(panel.trip.fare)} /><DetailRow label="Thời gian tạo" value={panel.trip.time} /></>}

      {panel?.kind === 'pending' && <><DetailRow label="Số lượng" value={formatNumber(pending.find(item => item.id === panel.id)?.count ?? 0)} /><DetailNote>{panel.id === 'complaints' ? 'Tổng yêu cầu hỗ trợ trong kỳ. Dữ liệu hiện chưa có trạng thái để xác định yêu cầu chưa xử lý.' : 'Số lượng đang chờ xử lý tại thời điểm tải dữ liệu. Giao diện tổng quan chỉ hiển thị thống kê.'}</DetailNote></>}
      {panel?.kind === 'activity' && <><DetailNote>{activities.find(item => item.id === panel.id)?.title}</DetailNote><DetailRow label="Thời gian" value={new Date(activities.find(item => item.id === panel.id)?.createdAt ?? '').toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} /></>}
      {panel?.kind === 'notifications' && <ActivityCard data={activities} expanded onSelect={id => setPanel({ kind: 'activity', id })} />}
      {panel?.kind === 'account' && <><View style={s.accountIdentity}><Avatar name={user.fullName || user.email} size={60} index={1} /><View><Text style={s.accountTitle}>{user.fullName}</Text><Text style={s.accountSubtitle}>{user.roleName}</Text></View></View><DetailRow label="Email" value={user.email} /><DetailRow label="Mã nhân viên" value={user.employeeCode} /><DetailRow label="Bộ phận" value={user.departmentName || 'Toàn hệ thống'} />{!!logoutError && <DetailNote>{logoutError}</DetailNote>}<Pressable accessibilityRole="button" disabled={loggingOut} onPress={() => void signOut()} style={[s.primaryButton, { backgroundColor: '#DC3545' }]}><Text style={s.primaryButtonText}>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</Text></Pressable></>}
      {panel?.kind === 'metric' && metricValues[panel.index] && <><DetailRow label="Giá trị" value={panel.index === 3 ? formatMoney(metricValues[panel.index].value) : formatNumber(metricValues[panel.index].value)} /><DetailNote>{metricDescriptions[panel.index]}</DetailNote></>}
      {panel?.kind === 'section' && <DetailNote>{panel.section === 'finance' || panel.section === 'reports' ? 'Các chỉ số tài chính trong tổng quan là hoa hồng đã đối soát. Báo cáo chi tiết sẽ được bổ sung ở trang quản lý riêng.' : 'Trang quản lý chi tiết cho mục này sẽ được bổ sung riêng. Bạn có thể xem số liệu hiện tại trên tổng quan.'}</DetailNote>}
    </DetailPanel>
  </SafeAreaView>;
}


const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, shell: { flex: 1, flexDirection: 'row' }, workspace: { flex: 1, minWidth: 0 }, content: { padding: 24, paddingTop: 20, maxWidth: 1800, width: '100%', alignSelf: 'center' }, tightContent: { padding: 16 },
  welcome: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, marginBottom: 20, zIndex: 5 }, mobileWelcome: { flexDirection: 'column', alignItems: 'flex-start', gap: 16 }, welcomeCopy: { flex: 1 }, welcomeTitle: { fontFamily: fonts.extraBold, color: colors.ink, fontSize: 23, letterSpacing: -.7 }, mobileTitle: { fontSize: 20 }, wave: { fontFamily: fonts.regular, fontSize: 21 }, welcomeSubtitle: { fontFamily: fonts.regular, color: '#7C809E', fontSize: 11, marginTop: 6 },
  dateArea: { position: 'relative', zIndex: 10 }, dateButton: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#FFFFFF', borderRadius: 22, minHeight: 42, paddingHorizontal: 15, borderWidth: 1, borderColor: '#EEEFFA', boxShadow: '0 3px 8px #1E245A05' }, dateText: { color: '#343A5C', fontFamily: fonts.semibold, fontSize: 10, marginRight: 10 }, dateMenu: { position: 'absolute', top: 49, right: 0, width: 220, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 6, boxShadow: '0 6px 30px #1E245A22', borderColor: '#EBE7F8', borderWidth: 1 }, dateOption: { padding: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 7 }, dateOptionText: { fontFamily: fonts.medium, fontSize: 11, color: colors.ink },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 18 }, columnsStack: { flexDirection: 'column' }, mainColumn: { flex: 1, minWidth: 0, gap: 18, width: '100%' }, charts: { flexDirection: 'row', gap: 18, alignItems: 'stretch' }, chartsStack: { flexDirection: 'column' }, rail: { gap: 18 }, mobileRail: { width: '100%' }, tabletRail: { width: '100%', flexDirection: 'row' }, flex: { flex: 1, minWidth: 0 },
  footer: { fontFamily: fonts.regular, fontSize: 9, color: '#9E9DB8', textAlign: 'center', marginTop: 22, marginBottom: 2 }, primaryButton: { backgroundColor: colors.primary, paddingHorizontal: 20, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9, marginTop: 18 }, primaryButtonText: { fontFamily: fonts.semibold, color: '#FFFFFF', fontSize: 12 }, accountIdentity: { flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 12 }, accountTitle: { fontFamily: fonts.bold, color: colors.ink, fontSize: 20 }, accountSubtitle: { fontFamily: fonts.regular, color: colors.muted, fontSize: 12, marginTop: 5 }, personRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border }, personName: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink }, personSubtitle: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 5 },
});
