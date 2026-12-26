import { Redirect } from 'expo-router';
import type { Metadata } from 'expo-router/server';

export function generateMetadata(): Metadata {
  return { title: 'Đăng nhập | YMo Admin' };
}

export default function IndexScreen() {
  return <Redirect href="/login" />;
}
