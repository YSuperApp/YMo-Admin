import { Link } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/theme';

export function generateMetadata(): Metadata {
  return { title: 'Không tìm thấy trang | YMo Admin' };
}

export default function NotFoundScreen() {
  return <SafeAreaView style={s.screen}><View style={s.content}>
    <Text style={s.code}>404</Text>
    <Text accessibilityRole="header" style={s.title}>Không tìm thấy trang</Text>
    <Text style={s.description}>Đường dẫn này không tồn tại trong YMo Admin.</Text>
    <Link href="/" style={s.link}>Về trang chủ</Link>
  </View></SafeAreaView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 24 }, content: { alignItems: 'center', gap: 16 },
  code: { color: colors.primary, fontSize: 56, fontWeight: '800' }, title: { color: colors.ink, fontSize: 24, fontWeight: '700', textAlign: 'center' }, description: { color: colors.muted, fontSize: 14, lineHeight: 24, textAlign: 'center' }, link: { color: colors.primary, fontSize: 15, fontWeight: '600', padding: 14 },
});
