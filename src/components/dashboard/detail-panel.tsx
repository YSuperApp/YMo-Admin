import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { PropsWithChildren } from 'react';

import { colors, fonts } from '../../constants/theme';
import { IconButton } from './primitives';

export function DetailPanel({ title, onClose, children, wide = false, maxWidth, subtitle = 'YMo Admin' }: PropsWithChildren<{ title: string | null; onClose: () => void; wide?: boolean; maxWidth?: number; subtitle?: string }>) {
  const { width } = useWindowDimensions();
  return <Modal visible={title !== null} transparent animationType="fade" onRequestClose={onClose}><View style={[s.overlay, width < 600 && s.mobileOverlay]}><Pressable accessibilityRole="button" accessibilityLabel="Đóng cửa sổ chi tiết" onPress={onClose} style={StyleSheet.absoluteFill} /><View accessibilityViewIsModal style={[s.panel, wide && { maxWidth: 1080 }, maxWidth !== undefined && { maxWidth }, width < 600 && s.mobilePanel]}><View style={s.header}><View style={s.headerText}><Text accessibilityRole="header" style={s.title}>{title}</Text><Text style={s.subtitle}>{subtitle}</Text></View><IconButton name="close" label="Đóng" onPress={onClose} /></View><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>{children}</ScrollView></View></View></Modal>;
}
export function DetailRow({ label, value }: { label: string; value: string }) { return <View style={s.detailRow}><Text style={s.label}>{label}</Text><Text style={s.value}>{value}</Text></View>; }
export function DetailNote({ children }: PropsWithChildren) { return <View style={s.note}><Text style={s.noteText}>{children}</Text></View>; }
const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#070F2D88', alignItems: 'center', justifyContent: 'center', padding: 32 }, mobileOverlay: { padding: 12 }, panel: { backgroundColor: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 540, maxHeight: '88%', boxShadow: '0 18px 80px #050C3322', overflow: 'hidden' }, mobilePanel: { maxHeight: '95%' }, header: { paddingLeft: 24, paddingRight: 14, paddingVertical: 18, borderBottomColor: colors.border, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center' }, headerText: { flex: 1 }, title: { fontFamily: fonts.bold, color: colors.ink, fontSize: 19 }, subtitle: { fontFamily: fonts.regular, color: colors.muted, fontSize: 10, marginTop: 6 }, content: { padding: 22 }, detailRow: { paddingVertical: 13, borderBottomColor: colors.border, borderBottomWidth: 1, gap: 8 }, label: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11 }, value: { color: colors.ink, fontFamily: fonts.semibold, fontSize: 13, lineHeight: 22 }, note: { backgroundColor: '#F4F1FD', borderRadius: 10, padding: 16, marginTop: 18 }, noteText: { fontFamily: fonts.regular, color: '#625782', fontSize: 12, lineHeight: 23 },
});
