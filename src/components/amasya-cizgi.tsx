import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useColors } from '@/theme';

/**
 * Amasya silueti, ince çizgiyle: Harşena dağı ve kalesi, kayaya oyulmuş kral mezarları,
 * Yalıboyu evleri ve Yeşilırmak. Ana sayfanın üstünde ve tanıtımda imza gibi kullanılır.
 */
const W = 360;
const H = 74;
const BASE = 62;

// [x, genişlik, yükseklik]: Yalıboyu evleri; üst kat taşkın (cumba), alt kat biraz içeride.
const EVLER: [number, number, number][] = [
  [52, 20, 17],
  [74, 17, 22],
  [104, 24, 15],
  [130, 19, 21],
  [151, 25, 25],
  [196, 17, 16],
  [215, 23, 21],
  [252, 20, 24],
  [274, 18, 17],
  [313, 21, 20],
];

// Irmak boyundaki kavaklar: [x, boy]
const AGACLAR: [number, number][] = [
  [93, 20],
  [184, 17],
  [242, 22],
  [300, 18],
];

const agac = ([x, h]: [number, number]) => {
  const ry = (h - 3) / 2;
  const cy = BASE - 3 - ry;
  return `M${x} ${BASE} V${BASE - 3} M${x} ${BASE - 3} A2.8 ${ry} 0 1 1 ${x} ${cy - ry} A2.8 ${ry} 0 1 1 ${x} ${BASE - 3}`;
};

const ev = ([x, w, h]: [number, number, number]) => {
  const t = BASE - h;
  const m = BASE - h / 2;
  const r = (n: number) => Math.round(n * 10) / 10;
  return [
    `M${x - 1.5} ${t} L${r(x + w / 2)} ${t - 6} L${x + w + 1.5} ${t}`,
    `M${x} ${t} V${m} H${x + w} V${t}`,
    `M${x + 2} ${m} V${BASE} M${x + w - 2} ${m} V${BASE}`,
    `M${r(x + w * 0.33)} ${t + 3} V${r(m - 3)} M${r(x + w * 0.67)} ${t + 3} V${r(m - 3)}`,
  ].join(' ');
};

const dalga = (y: number, from: number, to: number, step = 18, amp = 2.6) => {
  let d = `M${from} ${y}`;
  for (let x = from; x < to; x += step) d += ` Q${x + step / 2} ${y - amp} ${x + step} ${y}`;
  return d;
};

const DAG =
  'M0 46 C18 42 30 32 46 28 C60 24 70 28 82 22 C96 15 108 12 122 16 C134 19 140 14 152 10 C164 6 178 7 190 11 C204 15 214 23 230 25 C248 27 258 21 272 25 C290 30 304 37 322 39 C338 41 350 43 360 45';
const KALE = 'M160 9 V4 H163.5 V6 H167 V4 H170.5 V6 H174 V4 H177.5 V8';
const MEZARLAR = 'M99 29 V22 A4 4 0 0 1 107 22 V29 M113 27 V20 A4.5 4.5 0 0 1 122 20 V27 M98 31 H123 M207 33 V27 A3.5 3.5 0 0 1 214 27 V33';

export function AmasyaCizgi({ style, color }: { style?: StyleProp<ViewStyle>; color?: string }) {
  const c = useColors();
  const stroke = color ?? c.brandText;
  return (
    <View style={[{ width: '100%', aspectRatio: W / H }, style]} accessible accessibilityLabel="Amasya: Harşena dağı, kral mezarları, Yalıboyu evleri ve Yeşilırmak">
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet">
        <Path d={DAG} stroke={stroke} strokeWidth={1.2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
        <Path d={KALE} stroke={stroke} strokeWidth={1.2} fill="none" strokeLinejoin="round" opacity={0.55} />
        <Path d={MEZARLAR} stroke={stroke} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.7} />
        <Path d={EVLER.map(ev).join(' ')} stroke={stroke} strokeWidth={1.15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d={AGACLAR.map(agac).join(' ')} stroke={stroke} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.75} />
        <Path d={`M0 ${BASE} H${W}`} stroke={stroke} strokeWidth={1.15} strokeLinecap="round" />
        <Path d={dalga(BASE + 6, 6, 354)} stroke={stroke} strokeWidth={1.1} fill="none" strokeLinecap="round" opacity={0.6} />
        <Path d={dalga(BASE + 11, 40, 310, 22, 2)} stroke={stroke} strokeWidth={1} fill="none" strokeLinecap="round" opacity={0.35} />
      </Svg>
    </View>
  );
}
