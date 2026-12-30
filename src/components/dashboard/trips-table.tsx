import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { statusLabels, type Trip } from '../../constants/dashboard';
import { colors, fonts } from '../../constants/theme';
import { filterTrips, formatMoney } from '../../utils/dashboard';
import { Avatar, Card, Icon, StatusBadge } from './primitives';

type TripControls={query:string;status:string;onQueryChange:(value:string)=>void;onStatusChange:(value:string)=>void};
export function TripsTable({ trips, onSelect, onViewAll, full = false,controls,totalCount,loading=false,error='',footerRight,showFilters=true }: { trips: Trip[]; onSelect: (trip: Trip) => void; onViewAll?: () => void; full?: boolean;controls?:TripControls;totalCount?:number;loading?:boolean;error?:string;footerRight?:ReactNode;showFilters?:boolean }) {
  const screenWidth = useWindowDimensions().width; const dense = screenWidth >= 1024 && screenWidth < 1280;
  const [localQuery, setQuery] = useState(''); const [localStatus, setStatus] = useState('all');
  const query=controls?.query??localQuery,status=controls?.status??localStatus;
  const filtered = controls?trips:filterTrips(trips, query, status);
  const visible = full ? filtered : trips.slice(0, 5);
  return <Card title={controls?'Danh sách chuyến xe':full ? 'Tra cứu chuyến xe gần đây' : 'Chuyến xe gần đây'} action={!full && onViewAll ? { label: 'Xem thêm', onPress: onViewAll } : undefined} style={s.card}>
    {full && showFilters && <View style={s.filters}><View style={s.search}><Icon name="search" size={18} color={colors.muted} /><TextInput accessibilityLabel="Tìm chuyến xe, tài xế, khách hàng" value={query} onChangeText={controls?.onQueryChange??setQuery} placeholder="Tìm mã chuyến, tài xế, khách hàng..." placeholderTextColor="#9698AD" style={s.input} /></View><View style={s.statusFilters}>{[{ id: 'all', title: 'Tất cả' }, ...Object.entries(statusLabels).filter(([id])=>!controls||id!=='unknown').map(([id, title]) => ({ id, title }))].map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: status === item.id }} aria-pressed={status === item.id} key={item.id} onPress={() => (controls?.onStatusChange??setStatus)(item.id)} style={[s.filter, status === item.id && s.filterActive]}><Text style={[s.filterText, status === item.id && s.filterTextActive]}>{item.title}</Text></Pressable>)}</View></View>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tableScroll}><View style={[s.table, dense && { minWidth: 550 }]}>
      <View style={[s.row, s.header]}>{['Mã chuyến', 'Loại dịch vụ', 'Tài xế', 'Khách hàng', 'Cước phí', 'Trạng thái', 'Thời gian'].map((title, index) => <Text key={title} style={[s.headerText, dense && { fontSize: 8 }, { width: widths[index] }]}>{title}</Text>)}</View>
      {visible.map((trip, index) => <Pressable accessibilityRole="button" accessibilityLabel={`Xem chuyến ${trip.id}, ${trip.service}, ${statusLabels[trip.status]}`} key={trip.recordId??trip.id} onPress={() => onSelect(trip)} style={({ hovered, pressed }) => [s.row, s.dataRow, dense && { minHeight: 32 }, hovered && s.hover, pressed && { opacity: .7 }]}>
        <Text numberOfLines={1} style={[s.tripId, dense && { fontSize: 8 }, { width: widths[0] }]}>#{trip.id}</Text>
        <View style={[s.cell, { width: widths[1] }]}><View style={[s.serviceIcon, { backgroundColor: trip.service === 'YMo Bike' ? '#F0E8FF' : '#FFF0DA' }]}><Icon name={trip.service === 'YMo Bike' ? 'bike' : 'car'} size={15} color={trip.service === 'YMo Bike' ? '#823CFF' : '#FF9B14'} /></View><Text style={[s.cellText, dense && { fontSize: 8 }]}>{trip.service}</Text></View>
        <View style={[s.cell, { width: widths[2] }]}><Avatar name={trip.driver} size={18} index={index} /><Text numberOfLines={1} style={[s.personText, dense && { fontSize: 8 }]}>{trip.driver}</Text></View>
        <View style={[s.cell, { width: widths[3] }]}><Avatar name={trip.customer} size={18} index={index + 1} /><Text numberOfLines={1} style={s.personText}>{trip.customer}</Text></View>
        <Text numberOfLines={1} style={[s.fare, dense && { fontSize: 8 }, { width: widths[4] }]}>{trip.fare === null ? 'Chưa có' : formatMoney(trip.fare)}</Text>
        <View style={{ width: widths[5], paddingRight: 3 }}><StatusBadge status={trip.status} /></View>
        <Text style={[s.cellText, { width: widths[6], paddingLeft: 5 }]}>{trip.time}</Text>
      </Pressable>)}
      {loading?<View style={s.empty}><ActivityIndicator color={colors.primary}/><Text style={s.emptyCopy}>Đang tải chuyến xe…</Text></View>:error?<View style={s.empty}><Text accessibilityRole="alert" style={s.emptyTitle}>{error}</Text></View>:!visible.length&&<View style={s.empty}><Icon name="search" color="#A7A8C1" size={30} /><Text style={s.emptyTitle}>Không tìm thấy chuyến xe</Text><Text style={s.emptyCopy}>Thử mã chuyến, tên hoặc trạng thái khác.</Text></View>}
    </View></ScrollView>
    {full&&!loading&&!error&&<View style={s.footer}><Text accessibilityLiveRegion="polite" style={s.count}>Hiển thị {visible.length} / {totalCount??trips.length} {controls?'chuyến xe':'chuyến gần đây trong kỳ'}</Text>{footerRight}</View>}
  </Card>;
}
const widths = ['11%', '13%', '18%', '18%', '12%', '18%', '10%'] as const;
const s = StyleSheet.create({
  card: { paddingHorizontal: 16, paddingBottom: 10 }, tableScroll: { flexGrow: 1 }, table: { minWidth: 710, flex: 1 }, row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }, header: { minHeight: 34, backgroundColor: '#F7F6FF', borderRadius: 4 }, headerText: { fontFamily: fonts.bold, fontSize: 9, color: '#30334C' }, dataRow: { minHeight: 42, borderBottomWidth: 1, borderBottomColor: '#F2F2F8' }, hover: { backgroundColor: '#FAF8FF' }, cell: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 5 }, cellText: { fontFamily: fonts.medium, fontSize: 10, color: '#303651' }, personText: { fontFamily: fonts.medium, fontSize: 10, color: '#303651', flexShrink: 1 }, tripId: { fontFamily: fonts.semibold, fontSize: 10, color: '#6633D5' }, fare: { fontFamily: fonts.bold, fontSize: 10, color: '#303651' }, serviceIcon: { width: 23, height: 23, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  filters: { marginBottom: 18, gap: 12 }, search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderColor: '#E4E3F1', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12 }, input: { fontFamily: fonts.regular, fontSize: 12, color: colors.ink, minHeight: 44, flex: 1, outlineWidth: 0 }, statusFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, filter: { borderRadius: 7, backgroundColor: '#F6F5FB', paddingHorizontal: 10, minHeight: 34, justifyContent: 'center' }, filterActive: { backgroundColor: '#EDE5FF' }, filterText: { fontFamily: fonts.medium, fontSize: 11, color: '#696E88' }, filterTextActive: { color: '#6633D5' }, empty: { alignItems: 'center', gap: 12, padding: 35 }, emptyTitle: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 14 }, emptyCopy: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12 }, footer:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,marginTop:12,paddingBottom:4}, count: { fontFamily: fonts.regular, fontSize: 11, lineHeight:18, color: colors.muted, flexShrink:1 },
});
