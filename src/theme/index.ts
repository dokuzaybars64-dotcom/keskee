import { useColorScheme } from 'react-native';

import tema from './sipinden-tema.json';

export type Colors = typeof tema.colors.light;
export type TypeStyle = keyof typeof tema.typography;

export const typography = tema.typography;
export const fonts = tema.fontFamily;

const s = tema.spacing;
export const space = {
  1: s['1'],
  2: s['2'],
  3: s['3'],
  4: s['4'],
  5: s['5'],
  6: s['6'],
  8: s['8'],
  10: s['10'],
  12: s['12'],
} as const;

export const radius = tema.radius;
export const size = tema.size;

const toBoxShadow = (sh: (typeof tema.shadow)['card']) => {
  const hex = sh.shadowColor.replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `0px ${sh.shadowOffset.height}px ${sh.shadowRadius}px rgba(${r},${g},${b},${sh.shadowOpacity})`;
};

/** Gölgeler: tema dosyasındaki değerlerden üretilen boxShadow (iOS, Android ve web'de çalışır). */
export const shadow = {
  card: { boxShadow: toBoxShadow(tema.shadow.card) },
  raised: { boxShadow: toBoxShadow(tema.shadow.raised) },
  brand: { boxShadow: toBoxShadow(tema.shadow.brand) },
} as const;

/** Telefonun açık / koyu tema ayarına göre SİPİNDEN renkleri. */
export function useColors(): Colors {
  const scheme = useColorScheme();
  return scheme === 'dark' ? tema.colors.dark : tema.colors.light;
}

/** Sabit bir genişlik sınırı: web'de içerik telefon genişliğini aşmasın. */
export const MAX_WIDTH = 720;

/** Hareket: süreler (ms), yaylar ve basınca küçülme oranı (SİPİNDEN tema dosyasından). */
export const motion = {
  duration: tema.motion.duration,
  spring: tema.motion.spring,
  pressScale: tema.motion.pressScale,
  staggerMs: tema.motion.staggerMs,
  staggerMax: tema.motion.staggerMax,
} as const;

/**
 * Degradeler: yalnızca tema renklerinden. expo-linear-gradient `colors` dizisi olarak verilir.
 * scrim: fotoğraf üstü yazı için alttan koyulaşan örtü. brand: kırmızıdan koyu kırmızıya.
 */
export function gradients(c: Colors) {
  return {
    scrim: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.78)'] as const,
    scrimTop: ['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)'] as const,
    brand: [c.brand, c.brandDeep] as const,
  };
}

/** Koyu tema açık mı (kenarlık gibi yalnızca koyu temada gereken ayrıntılar için). */
export function useIsDark() {
  return useColorScheme() === 'dark';
}
