import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

export function LoginBackground() {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <LinearGradient colors={['#C5D9FF', '#E7EEFF', '#F1F5FF']} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
    <Svg width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="none" style={StyleSheet.absoluteFill} aria-hidden>
      <Defs><SvgGradient id="loginCorner" x1="0" y1="1" x2="1" y2="0"><Stop stopColor="#64CBFF" /><Stop offset="1" stopColor="#2968FF" /></SvgGradient><SvgGradient id="loginBottom" x1="0" y1="0" x2="1" y2="1"><Stop stopColor="#8CD3FF" /><Stop offset="1" stopColor="#4A72FF" /></SvgGradient></Defs>
      <Path d="M0 0H330C238 110 108 90 0 249Z" fill="#6C90FF" opacity={.35} />
      <Path d="M0 0H235C169 95 58 99 0 197Z" fill="url(#loginCorner)" />
      <Path d="M934 800H1200V584C1146 699 1092 707 934 800Z" fill="#A5D8FF" opacity={.5} />
      <Path d="M1020 800H1200V637C1153 729 1104 741 1020 800Z" fill="url(#loginBottom)" />
    </Svg>
  </View>;
}
