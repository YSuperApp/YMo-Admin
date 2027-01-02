import { Stack } from 'expo-router';
import { BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_600SemiBold, BeVietnamPro_700Bold, BeVietnamPro_800ExtraBold, useFonts } from '@expo-google-fonts/be-vietnam-pro';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { colors } from '../constants/theme';
import { AuthProvider } from '../contexts/auth-context';

export default function RootLayout() {
  const [loaded, error] = useFonts({ BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_600SemiBold, BeVietnamPro_700Bold, BeVietnamPro_800ExtraBold });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  return <>
    <StatusBar style="dark" />
    <AuthProvider><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" options={{ title: 'YMo Admin' }} />
      <Stack.Screen name="login" options={{ title: 'Đăng nhập | YMo Admin' }} />
      <Stack.Screen name="dashboard" options={{ title: 'Tổng quan | YMo Admin' }} />
      <Stack.Screen name="trips" options={{ title: 'Chuyến xe | YMo Admin' }} />
      <Stack.Screen name="consultation" options={{ title: 'Tư vấn tài xế | YMo Admin' }} />
      <Stack.Screen name="support" options={{ title: 'Hỗ trợ | YMo Admin' }} />
      <Stack.Screen name="complaints" options={{ title: 'Khiếu nại | YMo Admin' }} />
      <Stack.Screen name="platform-fee" options={{ title: 'Phí nền tảng | YMo Admin' }} />
      <Stack.Screen name="fare-rates" options={{ title: 'Bảng giá cước | YMo Admin' }} />
      <Stack.Screen name="withdrawals" options={{ title: 'Yêu cầu rút tiền | YMo Admin' }} />
      <Stack.Screen name="system-wallet" options={{ title: 'Ví admin | YMo Admin' }} />
      <Stack.Screen name="finance" options={{ title: 'Tài chính | YMo Admin' }} />
      <Stack.Screen name="withdrawals/[id]" options={{ title: 'Chi tiết yêu cầu rút tiền | YMo Admin' }} />
      <Stack.Screen name="drivers" options={{ title: 'Quản lý tài xế | YMo Admin' }} />
      <Stack.Screen name="driver-registration" options={{ title: 'Tạo mới tài xế | YMo Admin' }} />
      <Stack.Screen name="+not-found" options={{ title: 'Không tìm thấy trang | YMo Admin' }} />
    </Stack></AuthProvider>
  </>;
}
