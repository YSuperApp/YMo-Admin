import type { Metadata } from 'expo-router/server';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoginBackground } from '../components/auth/login-background';
import { LoginForm } from '../components/auth/login-form';

export function generateMetadata(): Metadata { return { title: 'Đăng nhập | YMo Admin', description: 'Đăng nhập hệ thống quản trị vận hành YMo.' }; }

export default function LoginScreen() {
  const { width, height } = useWindowDimensions(); const wide = width >= 900;
  return <View style={s.screen}>
    <LoginBackground />
    {wide && <View pointerEvents="none" style={s.illustrationArea}><Image source={require('../../assets/auth/login-illustration.png')} accessibilityLabel="Minh họa dịch vụ YMo với tài xế xe máy, ô tô và bản đồ thành phố" resizeMode="contain" style={s.illustration} /><LinearGradient colors={['#E7EEFF00', '#E7EEFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.illustrationFade} /></View>}
    <SafeAreaView style={s.safeArea}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.safeArea}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[s.scroll, { minHeight: height }, !wide && s.mobileScroll]}>
        <View style={[s.content, !wide && s.mobileContent]}>
          {wide && <View style={s.illustrationSpace} />}
          <View style={[s.formArea, !wide && s.mobileForm]}><LoginForm /></View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView></SafeAreaView>
  </View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#E3EDFF', overflow: 'hidden' }, safeArea: { flex: 1, zIndex: 1 }, scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 48, paddingVertical: 34 }, mobileScroll: { paddingHorizontal: 18, paddingVertical: 28 },
  content: { width: '100%', maxWidth: 1360, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 28 }, mobileContent: { flexDirection: 'column', gap: 0 }, illustrationSpace: { flex: 1 }, illustrationArea: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '58%', overflow: 'hidden' }, illustration: { position: 'absolute', top: 0, left: '-10%', width: '110%', height: '100%' }, illustrationFade: { position: 'absolute', top: 0, right: '10%', bottom: 0, width: '18%' }, formArea: { flex: 1, maxWidth: 510, zIndex: 2 }, mobileForm: { width: '100%', maxWidth: 510 },
});
