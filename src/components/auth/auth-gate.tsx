import { Redirect, router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { PropsWithChildren } from 'react';

import { useAuth } from '../../contexts/auth-context';
import { colors, fonts } from '../../constants/theme';

export function AuthGate({ children }: PropsWithChildren) {
  const { session, checking, sessionError, refresh } = useAuth();
  if (checking) return <View style={s.center}><ActivityIndicator color={colors.primary} /><Text style={s.message}>Đang kiểm tra phiên đăng nhập...</Text></View>;
  if (!session && sessionError) return <View style={s.center}><Text style={s.message}>{sessionError}</Text><Pressable accessibilityRole="button" onPress={() => void refresh()} style={s.button}><Text style={s.buttonText}>Thử lại</Text></Pressable><Pressable accessibilityRole="link" onPress={() => router.replace('/login')} style={s.button}><Text style={s.link}>Về đăng nhập</Text></Pressable></View>;
  if (!session) return <Redirect href="/login" />;
  return children;
}
const s = StyleSheet.create({center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 16, backgroundColor: colors.background }, message: { fontFamily: fonts.regular, color: '#6A6F8A', fontSize: 13, lineHeight: 23, textAlign: 'center' }, button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 9, backgroundColor: colors.primary }, buttonText: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 13 }, link: { color: '#FFFFFF', fontFamily: fonts.medium, fontSize: 12 }});
