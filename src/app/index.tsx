import type { Metadata } from 'expo-router/server';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/theme';

export function generateMetadata(): Metadata {
  return { title: 'YMo Admin', description: 'Ứng dụng quản trị YMo.' };
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 640;
  return <SafeAreaView style={s.screen}>
    <ScrollView contentContainerStyle={[s.scroll, compact && s.compactScroll]}>
      <View style={s.container}>
        <View style={s.brandRow}><View style={s.brandMark}><Text style={s.brandLetter}>Y</Text></View><Text style={s.brand}>YMo <Text style={s.admin}>Admin</Text></Text></View>
        <View style={[s.card, compact && s.compactCard]}>
          <View style={s.badge}><Text style={s.badgeText}>KHÔNG GIAN QUẢN TRỊ</Text></View>
          <Text accessibilityRole="header" style={[s.title, compact && s.compactTitle]}>Chào mừng đến với{ '\n' }YMo Admin</Text>
          <Text style={s.description}>Nền tảng cho ứng dụng quản trị hệ sinh thái YMo.</Text>
          <View style={s.divider} />
          <View style={[s.details, compact && s.compactDetails]}>
            <View style={s.detail}><Text style={s.label}>Ứng dụng</Text><Text style={s.value}>YMo Admin</Text></View>
            <View style={s.detail}><Text style={s.label}>Nền tảng</Text><Text style={s.value}>Web · Android · iOS</Text></View>
            <View style={s.detail}><Text style={s.label}>Phiên bản</Text><Text style={s.value}>1.0.0</Text></View>
          </View>
          <View style={s.notice}><Text style={s.noticeTitle}>Dự án đã sẵn sàng phát triển</Text><Text style={s.noticeText}>Các chức năng quản trị, đăng nhập và kết nối dữ liệu sẽ được bổ sung ở bước tiếp theo.</Text></View>
        </View>
        <Text style={s.footer}>YMo · Một phần của hệ sinh thái YSuper</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 48 }, compactScroll: { padding: 20 },
  container: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32 },
  brandMark: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brandLetter: { color: colors.surface, fontSize: 27, fontWeight: '800' }, brand: { fontSize: 23, fontWeight: '800', color: colors.ink }, admin: { fontWeight: '400', color: colors.muted },
  card: { padding: 48, backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border }, compactCard: { padding: 24 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 6, backgroundColor: '#EFF4FF' }, badgeText: { color: '#1849A9', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 40, lineHeight: 54, fontWeight: '700', color: colors.ink, marginTop: 24 }, compactTitle: { fontSize: 28, lineHeight: 40 },
  description: { color: colors.muted, fontSize: 16, lineHeight: 26, marginTop: 16 }, divider: { height: 1, backgroundColor: colors.border, marginVertical: 32 },
  details: { flexDirection: 'row', gap: 28, flexWrap: 'wrap' }, compactDetails: { flexDirection: 'column', gap: 20 }, detail: { flexGrow: 1, gap: 8 },
  label: { color: colors.muted, fontSize: 12 }, value: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  notice: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 12, marginTop: 32, gap: 8 }, noticeTitle: { color: '#344054', fontSize: 13, fontWeight: '600' }, noticeText: { color: colors.muted, fontSize: 13, lineHeight: 22 },
  footer: { color: colors.muted, fontSize: 12, lineHeight: 20, marginTop: 24, textAlign: 'center' },
});
