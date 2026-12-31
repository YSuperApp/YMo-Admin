import {View} from 'react-native';
import Svg,{Defs,LinearGradient,Stop,Rect,Path,Ellipse,G} from 'react-native-svg';

export function WalletIllustration(){return <View accessible={false} aria-hidden style={{width:155,height:122}}><Svg width={155} height={122} viewBox="0 0 180 140">
 <Defs>
  <LinearGradient id="wallet-body" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#D6F0FF"/><Stop offset=".5" stopColor="#9DD1FF"/><Stop offset="1" stopColor="#559BF7"/></LinearGradient>
  <LinearGradient id="wallet-edge" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#72C5FF"/><Stop offset="1" stopColor="#3076E4"/></LinearGradient>
  <LinearGradient id="wallet-gold" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFE38B"/><Stop offset="1" stopColor="#FFAF16"/></LinearGradient>
  <LinearGradient id="wallet-card" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#ECF7FF"/><Stop offset="1" stopColor="#71BBFF"/></LinearGradient>
 </Defs>
 <Ellipse cx={92} cy={126} rx={66} ry={8} fill="#003EA4" opacity={.2}/>
 <Path d="M29 46 Q29 37 39 37 H124 Q134 37 134 48 V111 H29Z" fill="#4A96EE"/>
 <G transform="rotate(-22 86 55)"><Rect x={50} y={24} width={76} height={48} rx={7} fill="url(#wallet-card)" stroke="#D1EDFF" strokeWidth={2}/><Rect x={58} y={34} width={60} height={10} rx={2} fill="#60ADF7"/><Rect x={58} y={52} width={27} height={5} rx={2} fill="#F2FAFF"/></G>
 <G transform="rotate(-12 91 57)"><Rect x={52} y={35} width={77} height={43} rx={6} fill="url(#wallet-gold)" stroke="#FFE8A2" strokeWidth={2}/><Rect x={61} y={46} width={49} height={6} rx={2} fill="#FFFFFF" opacity={.75}/></G>
 <Rect x={28} y={57} width={107} height={65} rx={12} fill="#2678E7" opacity={.35}/>
 <Rect x={25} y={53} width={107} height={65} rx={12} fill="url(#wallet-body)" stroke="#D3EEFF" strokeWidth={1.5}/>
 <Path d="M36 59 H119" stroke="#F4FBFF" strokeWidth={2} opacity={.75}/>
 <Rect x={106} y={77} width={36} height={26} rx={8} fill="url(#wallet-edge)" stroke="#A1D6FF"/>
 <Ellipse cx={118} cy={90} rx={4} ry={4} fill="#E4F6FF"/>
 {[{x:118,y:117},{x:146,y:104},{x:146,y:112},{x:146,y:120}].map((coin,index)=><G key={index}><Path d={`M${coin.x-14} ${coin.y} v5 a14 5 0 0 0 28 0 v-5Z`} fill="#EDA313"/><Ellipse cx={coin.x} cy={coin.y} rx={14} ry={5} fill="url(#wallet-gold)" stroke="#FFEAA1"/><Ellipse cx={coin.x} cy={coin.y} rx={9} ry={2.6} fill="none" stroke="#F5B735" strokeWidth={1}/></G>)}
 <Path d="M20 41 l-6 -6 M26 32 l-1 -8 M14 50 l-8 -1" stroke="#FFDC67" strokeWidth={4} strokeLinecap="round"/>
 </Svg></View>;}
