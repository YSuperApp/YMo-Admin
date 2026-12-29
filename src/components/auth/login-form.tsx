import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Redirect, router } from 'expo-router';

import { fonts } from '../../constants/theme';
import { validateLogin, type LoginErrors } from '../../utils/login';
import { DetailNote, DetailPanel } from '../dashboard/detail-panel';
import { BrandMark, Icon } from '../dashboard/primitives';
import { useAuth } from '../../contexts/auth-context';
import { adminLanding } from '../../utils/admin-navigation';

export function LoginForm() {
  const { session, login, sessionError } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const compact = useWindowDimensions().width < 600;
  const [identifier, setIdentifier] = useState(''); const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false); const [remember, setRemember] = useState(true);
  const [focused, setFocused] = useState<'identifier' | 'password' | null>(null);
  const [errors, setErrors] = useState<LoginErrors>({}); const [notice, setNotice] = useState(''); const [forgot, setForgot] = useState(false);
  const identifierRef = useRef<ComponentRef<typeof TextInput>>(null); const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function submit() {
    if (submitting) return;
    const nextErrors = validateLogin(identifier, password); setErrors(nextErrors); setNotice('');
    if (nextErrors.identifier) { identifierRef.current?.focus(); return; }
    if (nextErrors.password) { passwordRef.current?.focus(); return; }
    setSubmitting(true);
    try { const next=await login(identifier, password, remember); setPassword(''); router.replace(adminLanding(next.user)); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Không thể đăng nhập. Vui lòng thử lại.'); }
    finally { setSubmitting(false); }
  }

  if (session) return <Redirect href={adminLanding(session.user)} />;

  return <View style={[s.card, compact && s.compactCard]}>
    <View accessibilityLabel="YMo Admin" style={s.brand}>
      <BrandMark size={compact ? 76 : 88} /><View><Text style={[s.brandName, compact && { fontSize: 39 }]}>YMo</Text><View style={s.adminPill}><Text style={s.adminText}>Admin</Text></View></View>
    </View>
    <Text accessibilityRole="header" style={[s.title, compact && { fontSize: 20, lineHeight: 30 }]}>Đăng nhập hệ thống quản trị</Text>
    <Text style={s.subtitle}>Quản lý vận hành, tài xế, chuyến xe và tài chính của YMo</Text>
    <View style={s.fields}>
      <View>
        <View style={[s.inputWrap, focused === 'identifier' && s.focused, errors.identifier && s.invalid]}><Icon name="mail" size={21} color={errors.identifier ? '#D94758' : '#71798B'} /><TextInput ref={identifierRef} accessibilityLabel="Email hoặc tên đăng nhập" aria-invalid={!!errors.identifier} placeholder="Email hoặc tên đăng nhập" placeholderTextColor="#777B8F" autoComplete="username" textContentType="username" autoCapitalize="none" autoCorrect={false} value={identifier} onChangeText={value => { setIdentifier(value); setErrors(previous => ({ ...previous, identifier: undefined })); setNotice(''); }} onFocus={() => setFocused('identifier')} onBlur={() => setFocused(null)} onSubmitEditing={() => passwordRef.current?.focus()} returnKeyType="next" style={s.input} /></View>
        {errors.identifier && <Text accessibilityRole="alert" style={s.error}>{errors.identifier}</Text>}
      </View>
      <View>
        <View style={[s.inputWrap, focused === 'password' && s.focused, errors.password && s.invalid]}><Icon name="lock" size={21} color={errors.password ? '#D94758' : '#71798B'} /><TextInput ref={passwordRef} accessibilityLabel="Mật khẩu" aria-invalid={!!errors.password} placeholder="Mật khẩu" placeholderTextColor="#777B8F" autoComplete="current-password" textContentType="password" autoCapitalize="none" autoCorrect={false} secureTextEntry={!visible} value={password} onChangeText={value => { setPassword(value); setErrors(previous => ({ ...previous, password: undefined })); setNotice(''); }} onFocus={() => setFocused('password')} onBlur={() => setFocused(null)} onSubmitEditing={submit} returnKeyType="go" style={s.input} /><Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={visible} onPress={() => setVisible(!visible)} style={s.visibility}><Icon name={visible ? 'eyeOff' : 'eye'} size={20} color="#7B8293" /></Pressable></View>
        {errors.password && <Text accessibilityRole="alert" style={s.error}>{errors.password}</Text>}
      </View>
    </View>
    <View style={s.options}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel="Ghi nhớ đăng nhập" accessibilityState={{ checked: remember }} aria-checked={remember} onPress={() => setRemember(!remember)} style={s.remember}><View style={[s.checkbox, remember && s.checkboxSelected]}>{remember && <Icon name="check" size={15} color="#FFFFFF" strokeWidth={3} />}</View><Text style={s.rememberText}>Ghi nhớ đăng nhập</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => setForgot(true)} style={s.forgot}><Text style={s.forgotText}>Quên mật khẩu?</Text></Pressable>
    </View>
    {!!(notice || sessionError) && <View accessibilityRole="alert" style={s.notice}><Icon name="support" size={19} color="#7160A2" /><Text style={s.noticeText}>{notice || sessionError}</Text></View>}
    <Pressable accessibilityRole="button" accessibilityLabel="Đăng nhập" accessibilityState={{ disabled: submitting, busy: submitting }} disabled={submitting} onPress={() => void submit()} style={({ hovered, pressed }) => [s.submit, hovered && s.submitHover, (pressed || submitting) && { opacity: .85 }]}><LinearGradient colors={['#1357FF', '#2F39F7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.submitGradient}>{submitting ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Icon name="login" size={21} color="#FFFFFF" strokeWidth={2.2} />}<Text style={s.submitText}>{submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}</Text></LinearGradient></Pressable>
    <DetailPanel title={forgot ? 'Quên mật khẩu?' : null} subtitle="Hỗ trợ tài khoản quản trị" onClose={() => setForgot(false)}><DetailNote>Vui lòng liên hệ quản trị viên hệ thống YMo để được hỗ trợ cấp lại mật khẩu quản trị. Chức năng tự khôi phục mật khẩu hiện chưa khả dụng.</DetailNote><Pressable accessibilityRole="button" onPress={() => setForgot(false)} style={s.closeHelp}><Text style={s.closeHelpText}>Đã hiểu</Text></Pressable></DetailPanel>
  </View>;
}

const s = StyleSheet.create({
  card: { width: '100%', maxWidth: 510, backgroundColor: '#FFFFFFF5', borderRadius: 26, padding: 30, paddingTop: 32, paddingBottom: 28, boxShadow: '0 16px 60px #3B69CF18', borderColor: '#FFFFFF', borderWidth: 1 }, compactCard: { padding: 23, paddingTop: 30, paddingBottom: 24, borderRadius: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 24 }, brandName: { fontFamily: fonts.extraBold, color: '#0B143E', fontSize: 45, lineHeight: 55, letterSpacing: -1.5 }, adminPill: { backgroundColor: '#E0D8FF', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 1 }, adminText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#7835FF' },
  title: { fontFamily: fonts.extraBold, fontSize: 22, lineHeight: 32, color: '#11173B', textAlign: 'center', letterSpacing: -.7 }, subtitle: { fontFamily: fonts.regular, color: '#676C80', fontSize: 11, lineHeight: 19, textAlign: 'center', marginTop: 6, marginBottom: 25 },
  fields: { gap: 12 }, inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: '#DBDFED', backgroundColor: '#FFFFFF', borderRadius: 12, minHeight: 46, paddingLeft: 14, paddingRight: 5 }, focused: { borderColor: '#7D91FF', boxShadow: '0 0 0 3px #6682FF17' }, invalid: { borderColor: '#E58B98' }, input: { fontFamily: fonts.regular, fontSize: 12, color: '#242A43', flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 10, outlineWidth: 0 }, visibility: { width: 38, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  options: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 5, marginBottom: 12 }, remember: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42 }, checkbox: { width: 18, height: 18, borderRadius: 4, borderColor: '#B9BDCD', borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' }, checkboxSelected: { backgroundColor: '#4048FF', borderColor: '#4048FF' }, rememberText: { fontFamily: fonts.regular, fontSize: 11, color: '#222947' }, forgot: { minHeight: 42, justifyContent: 'center' }, forgotText: { fontFamily: fonts.medium, color: '#8040FF', fontSize: 11 },
  error: { fontFamily: fonts.regular, fontSize: 10, lineHeight: 17, color: '#C34154', marginTop: 5, paddingHorizontal: 2 }, notice: { backgroundColor: '#F3EFFC', borderRadius: 10, flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, marginBottom: 14 }, noticeText: { fontFamily: fonts.regular, color: '#665789', fontSize: 11, lineHeight: 19, flex: 1 },
  submit: { borderRadius: 12, overflow: 'hidden' }, submitHover: { boxShadow: '0 6px 18px #2A4EF02A' }, submitGradient: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, submitText: { fontFamily: fonts.bold, color: '#FFFFFF', fontSize: 15 }, closeHelp: { minHeight: 44, backgroundColor: '#3047F6', justifyContent: 'center', alignItems: 'center', borderRadius: 10, marginTop: 20 }, closeHelpText: { fontFamily: fonts.semibold, fontSize: 13, color: '#FFFFFF' },
});
