import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { OverviewPoint } from '../../services/admin-overview';
import { colors, fonts } from '../../constants/theme';
import { formatMoney, formatNumber } from '../../utils/dashboard';

export function RevenueChart({ data }: { data: OverviewPoint[] }) {
  const dense = useWindowDimensions().width < 1280;
  const [graphWidth, setGraphWidth] = useState(555); const [bars, setBars] = useState(true); const [line, setLine] = useState(true); const [selected, setSelected] = useState<number | null>(null);
  const revenueMax = Math.max(4, Math.ceil(Math.max(0, ...data.map(item => item.revenue)) / 4) * 4);
  const tripMax = Math.max(4, Math.ceil(Math.max(0, ...data.map(item => item.trips)) / 4) * 4);
  const x = (index: number) => 46 + index * (graphWidth - 104) / Math.max(1, data.length - 1);
  const y = (value: number, max: number) => 178 - value / max * 151;
  const points = data.map((item, index) => `${x(index)},${y(item.trips, tripMax)}`).join(' L');
  const chosen = selected === null ? null : data[selected];
  return <View style={[s.card, dense && { padding: 12 }]}>
    <View style={s.header}><Text accessibilityRole="header" style={s.title}>Doanh thu & Số chuyến</Text><View style={s.legends}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: bars }} aria-checked={bars} accessibilityLabel="Hiện doanh thu trên biểu đồ" onPress={() => setBars(!bars)} style={[s.legend, !bars && s.off]}><View style={[s.dot, { backgroundColor: colors.primary }]} /><Text style={s.legendText}>Hoa hồng (đ)</Text></Pressable>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: line }} aria-checked={line} accessibilityLabel="Hiện số chuyến trên biểu đồ" onPress={() => setLine(!line)} style={[s.legend, !line && s.off]}><View style={[s.dot, { backgroundColor: colors.blue }]} /><Text style={s.legendText}>Số chuyến</Text></Pressable>
    </View></View>
    <View style={s.graph} onLayout={event => setGraphWidth(Math.max(250, event.nativeEvent.layout.width))}>
      <Svg width="100%" height={196} viewBox={`0 0 ${graphWidth} 211`} preserveAspectRatio="none">
        {[0, .25, .5, .75, 1].map(ratio => <G key={ratio}><Line x1={26} x2={graphWidth - 45} y1={y(ratio, 1)} y2={y(ratio, 1)} stroke="#ECEEF8" /><SvgText x={23} y={y(ratio, 1) + 3} textAnchor="end" fontSize={8} fill="#656B92">{new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format(revenueMax * ratio)}</SvgText><SvgText x={graphWidth - 38} y={y(ratio, 1) + 3} fontSize={8} fill="#656B92">{formatNumber(Math.round(tripMax * ratio))}</SvgText></G>)}
        {bars && data.map((item, index) => <Rect key={index} x={x(index) - 4} y={y(item.revenue, revenueMax)} width={Math.max(3, Math.min(24, (graphWidth - 104) / Math.max(1, data.length - 1) * .55))} height={178 - y(item.revenue, revenueMax)} rx={3} fill="#AC8BFF" />)}
        {line && data.length > 0 && <Path d={`M${points}`} fill="none" stroke="#1677FF" strokeWidth={2} />}
        {line && data.map((item, index) => <Circle key={index} cx={x(index)} cy={y(item.trips, tripMax)} r={2} fill="#1677FF" />)}
        {data.map((item, index) => index % Math.ceil(data.length / 7) === 0 || index === data.length - 1 ? <SvgText key={index} x={x(index)} y={202} textAnchor="middle" fontSize={9} fill="#4B5278">{item.label}</SvgText> : null)}
      </Svg>
      <View style={s.hitArea}>{data.map((item, index) => <Pressable key={index} accessibilityRole="button" accessibilityLabel={`${item.label}: doanh thu ${formatMoney(item.revenue)}, ${item.trips} chuyến`} onPress={() => setSelected(selected === index ? null : index)} style={s.hit} />)}</View>
    </View>
    {chosen && <View style={s.tooltip}><Text style={s.tooltipText}>{chosen.label} · {formatMoney(chosen.revenue)} · {formatNumber(chosen.trips)} chuyến</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng chi tiết biểu đồ" onPress={() => setSelected(null)}><Text style={s.tooltipClose}>×</Text></Pressable></View>}
  </View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', padding: 18, borderRadius: 14, flex: 1.6, minWidth: 0, boxShadow: '0 4px 15px #1C1E5B06' }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }, title: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink }, legends: { flexDirection: 'row', gap: 12, alignItems: 'center' }, legend: { flexDirection: 'row', gap: 5, alignItems: 'center', minHeight: 28 }, dot: { width: 8, height: 8, borderRadius: 4 }, legendText: { fontFamily: fonts.regular, fontSize: 9, color: '#596081' }, off: { opacity: .35 }, graph: { marginTop: 4, position: 'relative' }, hitArea: { position: 'absolute', top: 0, bottom: 0, left: '5%', right: '8%', flexDirection: 'row' }, hit: { flex: 1 }, tooltip: { position: 'absolute', top: 54, right: 20, left: 40, backgroundColor: '#152149F0', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, tooltipText: { flex: 1, minWidth: 0, color: '#FFFFFF', fontFamily: fonts.medium, fontSize: 10 }, tooltipClose: { color: '#FFFFFF', paddingHorizontal: 4, fontSize: 20 },
});
