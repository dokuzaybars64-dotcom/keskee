import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { oduller, type DilimRengi } from '@/lib/cark';
import { fonts, useColors } from '@/theme';

export const DONUS_SURESI = 4600;

export type CarkiRef = {
  /** Çarkı döndürür, `dilim` numaralı dilimin ortası en üstteki oka gelir. */
  cevir: (dilim: number) => void;
};

const nokta = (m: number, r: number, aci: number) => {
  const rad = (aci * Math.PI) / 180;
  return `${m + r * Math.sin(rad)} ${m - r * Math.cos(rad)}`;
};

/** Haftalık ödül çarkı: kırmızı dilimler, büyük ödül altın, boş dilim açık renk. */
export const Carki = forwardRef<CarkiRef, { boyut: number }>(function Carki({ boyut }, ref) {
  const c = useColors();
  const aci = useSharedValue(0);
  const donen = useAnimatedStyle(() => ({ transform: [{ rotate: `${aci.get()}deg` }] }));
  const dilimAcisi = 360 / oduller.length;
  const m = boyut / 2;
  const r = m - 10;

  useImperativeHandle(ref, () => ({
    cevir: (dilim) => {
      // Dilimin içinde rastgele bir yere dur; birkaç tam tur at.
      const hedef = dilim * dilimAcisi + dilimAcisi / 2 + (Math.random() - 0.5) * dilimAcisi * 0.6;
      const simdi = aci.get();
      const son = simdi - (simdi % 360) + 360 * 6 + (360 - hedef);
      aci.set(withTiming(son, { duration: DONUS_SURESI, easing: Easing.out(Easing.cubic) }));
    },
  }));

  const renk: Record<DilimRengi, { zemin: string; yazi: string }> = {
    brand: { zemin: c.brand, yazi: c.onBrand },
    deep: { zemin: c.brandDeep, yazi: c.onBrand },
    gold: { zemin: c.gold, yazi: c.onGold },
    bos: { zemin: c.brandWash, yazi: c.brandText },
  };

  return (
    <View style={{ width: boyut, height: boyut + 14, alignItems: 'center' }} accessibilityRole="image" accessibilityLabel={`Ödül çarkı: ${oduller.map((o) => o.baslik).join(', ')}`}>
      <Animated.View style={[{ width: boyut, height: boyut, marginTop: 14 }, donen]}>
        <Svg width={boyut} height={boyut}>
          <Circle cx={m} cy={m} r={m - 2} fill={c.brandDeep} />
          {oduller.map((o, i) => {
            const a0 = i * dilimAcisi;
            const a1 = a0 + dilimAcisi;
            const t = renk[o.renk];
            return (
              <G key={o.id}>
                <Path d={`M ${m} ${m} L ${nokta(m, r, a0)} A ${r} ${r} 0 0 1 ${nokta(m, r, a1)} Z`} fill={t.zemin} stroke={c.surface} strokeWidth={2} />
                <G transform={`rotate(${a0 + dilimAcisi / 2} ${m} ${m})`}>
                  <SvgText
                    x={m}
                    y={m - r * 0.66}
                    fill={t.yazi}
                    fontSize={boyut < 300 ? 13 : 15}
                    fontFamily={fonts['800']}
                    fontWeight="800"
                    textAnchor="middle">
                    {o.kisa}
                  </SvgText>
                </G>
              </G>
            );
          })}
          {/* Dış halkadaki ışıklar */}
          {oduller.map((o, i) => (
            <Circle key={`isik-${o.id}`} cx={Number(nokta(m, m - 6, i * dilimAcisi).split(' ')[0])} cy={Number(nokta(m, m - 6, i * dilimAcisi).split(' ')[1])} r={3} fill={c.gold} />
          ))}
          <Circle cx={m} cy={m} r={boyut * 0.11} fill={c.surface} stroke={c.brandDeep} strokeWidth={4} />
          <Circle cx={m} cy={m} r={boyut * 0.045} fill={c.brand} />
        </Svg>
      </Animated.View>
      {/* Sabit ok: kazanan dilimi gösterir */}
      <View style={{ position: 'absolute', top: 0 }} pointerEvents="none">
        <Svg width={34} height={36}>
          <Path d="M 3 3 L 31 3 L 17 33 Z" fill={c.ink} stroke={c.surface} strokeWidth={3} strokeLinejoin="round" />
        </Svg>
      </View>
    </View>
  );
});
