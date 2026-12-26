import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { Overview, OverviewActivity } from '../../services/admin-overview';
import { colors, fonts } from '../../constants/theme';
import { Card, Icon } from './primitives';

export function queueItems(queues: Overview['queues']) { return [
  { id: 'verify', title: 'Xác minh tài xế mới', count: queues.driverVerifications, icon: 'driver' as const },
  { id: 'complaints', title: 'Yêu cầu hỗ trợ trong kỳ', count: queues.supportRequests, icon: 'warning' as const },
  { id: 'withdrawal', title: 'Rút tiền chờ xử lý', count: queues.withdrawals, icon: 'finance' as const },
]; }
export function PendingCard({ data, onSelect }: { data: Overview['queues']; onSelect: (id: string) => void }) {
  const width = useWindowDimensions().width; const dense = width >= 1024 && width < 1280;
  return <Card title="Cần theo dõi" style={s.card}><View style={s.pendingList}>{queueItems(data).map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => onSelect(item.id)} style={[s.pendingRow, dense && { minHeight: 30 }]}><View style={s.pendingIcon}><Icon name={item.icon} size={17} color="#FF4966" /></View><Text style={[s.pendingTitle, dense && { fontSize: 9 }]}>{item.title}</Text><View style={s.count}><Text style={s.countText}>{item.count}</Text></View><Icon name="right" size={15} color="#646A8C" /></Pressable>)}</View></Card>;
}
export function ActivityCard({ data, onSelect, expanded = false }: { data: OverviewActivity[]; onSelect: (id: string) => void; expanded?: boolean }) {
  return <Card title={expanded ? 'Hoạt động trong kỳ' : 'Hoạt động gần đây'} style={s.card}><View>{data.map((activity, index) => <Pressable key={activity.id} accessibilityRole="button" onPress={() => onSelect(activity.id)} style={s.activityRow}>
    <View style={s.activityTrack}>{index < data.length - 1 && <View style={s.connector} />}<View style={[s.activityIcon, { backgroundColor: '#EEE9FF' }]}><Icon name={activity.kind === 'trip' ? 'car' : activity.kind === 'withdrawal' ? 'finance' : 'support'} size={17} color={colors.primary} /></View></View><View style={s.activityCopy}><Text style={s.activityTitle}>{activity.title}</Text><Text style={s.time}>{new Date(activity.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</Text></View>
  </Pressable>)}{data.length === 0 && <Text style={s.time}>Chưa có hoạt động trong kỳ này.</Text>}</View></Card>;
}

const s = StyleSheet.create({
  card: { padding: 16 }, total: { position: 'absolute', top: 18, left: 125, backgroundColor: '#FF4161', width: 17, height: 17, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, totalText: { fontFamily: fonts.bold, fontSize: 9, color: '#FFFFFF' }, pendingList: { gap: 8, marginTop: -5 }, pendingRow: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 38, borderRadius: 8 }, pendingIcon: { backgroundColor: '#FFE9ED', width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, pendingTitle: { fontFamily: fonts.medium, fontSize: 10, color: '#303650', flex: 1 }, count: { backgroundColor: '#FFE1E6', width: 21, height: 21, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, countText: { fontFamily: fonts.semibold, fontSize: 11, color: '#FF4161' }, hover: { backgroundColor: '#FAF8FF' },
  activityRow: { flexDirection: 'row', gap: 11, minHeight: 57, borderRadius: 8 }, activityTrack: { width: 32, alignItems: 'center' }, activityIcon: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 2 }, connector: { position: 'absolute', top: 30, bottom: -5, width: 1, backgroundColor: '#EDEAF6' }, activityCopy: { flex: 1, paddingTop: 3, paddingBottom: 12 }, activityTitle: { color: '#303650', fontFamily: fonts.medium, fontSize: 10, lineHeight: 17 }, time: { color: colors.muted, fontFamily: fonts.regular, fontSize: 9, marginTop: 3 },
});
