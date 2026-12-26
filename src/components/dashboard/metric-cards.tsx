import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { Range } from '../../constants/dashboard';
import type { Overview } from '../../services/admin-overview';
import { colors, fonts } from '../../constants/theme';
import { formatNumber } from '../../utils/dashboard';
import { Icon, type IconName } from './primitives';

export function MetricCards({ data, range, onSelect }: { data: Overview['metrics']; range: Range; onSelect: (index: number) => void }) {
  const { width } = useWindowDimensions(); const mobile = width < 600; const tight = width < 1280; const dense = width >= 1024 && width < 1280;
  const items: { label: string; metric: Overview['metrics']['trips']; icon: IconName; color: string; bg: string; money?: boolean }[] = [
    { label: 'Tổng chuyến xe', metric: data.trips, icon: 'car', color: '#843BFF', bg: '#F0E7FF' },
    { label: 'Tài xế đang hoạt động', metric: data.activeDrivers, icon: 'driver', color: '#1685FF', bg: '#E1EFFF' },
    { label: 'Khách hàng hoạt động', metric: data.activeCustomers, icon: 'users', color: '#5D58FF', bg: '#E9ECFF' },
    { label: 'Doanh thu nền tảng', metric: data.platformRevenue, icon: 'coins', color: '#FFB21C', bg: '#FFF4DC', money: true },
  ];
  const comparison = range === 'today' ? 'hôm qua' : 'kỳ trước';
  return <View style={s.grid}>{items.map((item, index) => {
    const change = item.metric.changePercent;
    return <Pressable key={item.label} accessibilityRole="button" accessibilityLabel={`${item.label}: ${formatNumber(item.metric.value)}${item.money ? ' đồng' : ''}`} onPress={() => onSelect(index)} style={({ hovered, pressed }) => [s.card, { width: width >= 1024 ? '23.8%' : '48%', padding: tight ? 12 : 16 }, dense && { minHeight: 96 }, hovered && s.hover, pressed && { opacity: .7 }]}>
      <View style={[s.metricTop, tight && { gap: 8 }]}><View style={[s.icon, { backgroundColor: item.bg }, tight && { width: 36, height: 36 }]}><Icon name={item.icon} color={item.color} size={25} /></View><View style={s.info}><Text style={s.label}>{item.label}</Text>{!mobile && <Text numberOfLines={1} style={[s.value, item.money && s.money, tight && { fontSize: item.money ? 17 : 24 }]}>{formatNumber(item.metric.value)}{item.money && <Text style={s.currency}>đ</Text>}</Text>}</View></View>
      {mobile && <Text numberOfLines={1} style={[s.value, { marginTop: 8, fontSize: item.money ? 18 : 26 }]}>{formatNumber(item.metric.value)}{item.money && <Text style={s.currency}>đ</Text>}</Text>}
      <View style={s.metricBottom}><Text style={[s.growthText, { color: change !== null && change < 0 ? '#D3415D' : colors.green }]}>{index === 1 ? 'Đang trực tuyến' : change === null ? 'Chưa có cơ sở so sánh' : `${change > 0 ? '+' : ''}${formatNumber(change)}% so với ${comparison}`}</Text></View>
    </Pressable>;
  })}</View>;
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 14, marginBottom: 18 }, card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, minHeight: 126, boxShadow: '0 4px 14px #15154706', overflow: 'hidden' }, hover: { boxShadow: '0 6px 20px #5F44C314' }, metricTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' }, icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, info: { flex: 1, minWidth: 0 }, label: { fontFamily: fonts.medium, fontSize: 10, color: '#343950', minHeight: 19, lineHeight: 16 }, value: { fontFamily: fonts.extraBold, color: colors.ink, fontSize: 27, lineHeight: 37, letterSpacing: -.9 }, money: { fontSize: 23, letterSpacing: -1 }, currency: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 0 }, metricBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 2, gap: 3 }, growth: { flexDirection: 'row', alignItems: 'center', gap: 3 }, growthText: { fontFamily: fonts.semibold, fontSize: 10, color: '#0AA66A' }, comparison: { fontFamily: fonts.regular, fontSize: 8, color: '#777B96' },
});
