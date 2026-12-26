import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { OverviewService } from '../../services/admin-overview';
import { colors, fonts } from '../../constants/theme';
import { formatNumber } from '../../utils/dashboard';
import { Card, Icon } from './primitives';

export function ServiceChart({ data }: { data: OverviewService[] }) {
  const [selected, setSelected] = useState<'bike' | 'car' | null>(null);
  const width = useWindowDimensions().width; const size = width < 600 ? 140 : width < 1200 ? 100 : 148;
  const total = data.reduce((sum, item) => sum + item.trips, 0); const circumference = 2 * Math.PI * 62;
  const car = data.find(item => item.code === 'car'); const selectedCount = data.find(item => item.code === selected)?.trips ?? 0;
  return <Card title="Tỷ lệ chuyến theo dịch vụ" style={s.card}><View style={s.content}>
    <View accessibilityRole="image" accessibilityLabel={data.map(item => `YMo ${item.code === 'bike' ? 'Bike' : 'Car'} ${item.percent}%`).join(', ')} style={[s.donut, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 160 160"><Circle cx={80} cy={80} r={62} fill="none" stroke={total ? '#1675FF' : '#ECECF5'} strokeWidth={22} opacity={selected === 'car' ? .2 : 1} />{total > 0 && <Circle cx={80} cy={80} r={62} fill="none" stroke="#7D3DF4" strokeWidth={22} strokeDasharray={`${circumference * (car?.trips ?? 0) / total} ${circumference}`} transform="rotate(-90 80 80)" opacity={selected === 'bike' ? .2 : 1} />}</Svg>
      <View pointerEvents="none" style={s.center}><Text style={[s.total, size < 120 && { fontSize: 17 }]}>{formatNumber(selected ? selectedCount : total)}</Text><Text style={s.caption}>{selected ? selected === 'bike' ? 'YMo Bike' : 'YMo Car' : 'Chuyến'}</Text></View>
    </View><View style={s.legend}>{data.map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: selected === item.code }} key={item.code} onPress={() => setSelected(selected === item.code ? null : item.code)} style={[s.legendRow, selected === item.code && s.selected]}><View style={s.legendIcon}><Icon name={item.code} size={15} color={colors.primary} /></View><Text style={s.label}>YMo {item.code === 'bike' ? 'Bike' : 'Car'}</Text><Text style={s.percent}>{formatNumber(item.percent)}%</Text></Pressable>)}</View>
  </View></Card>;
}

const s = StyleSheet.create({
  card: { flex: 1, minWidth: 0, padding: 14 }, content: { flex: 1, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingVertical: 5 }, donut: { width: 158, height: 158 }, center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, total: { fontFamily: fonts.extraBold, fontSize: 21, color: colors.ink, letterSpacing: -1 }, caption: { fontFamily: fonts.medium, fontSize: 11, color: '#4C5271', marginTop: 2 }, legend: { flex: 1, minWidth: 90, gap: 10 }, legendRow: { minHeight: 34, flexDirection: 'row', gap: 4, alignItems: 'center', borderRadius: 8, paddingHorizontal: 3 }, selected: { backgroundColor: '#F2EEFF' }, legendIcon: { width: 20, height: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, label: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 8.5, flex: 1 }, percent: { color: colors.ink, fontFamily: fonts.bold, fontSize: 10 },
});
