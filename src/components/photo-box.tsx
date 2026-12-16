import { Image } from 'expo-image';
import { View, type ViewStyle } from 'react-native';

import { useColors } from '@/theme';
import { Text } from './text';

/**
 * İşletme fotoğrafı. `photo` (uygulamadaki dosya ya da internet adresi) varsa expo-image ile
 * gösterilir; yoksa (ya da yüklenene kadar) renkli kutu görünür. Oranlar korunur (kart 4:3, kapak 16:9).
 */
export function PhotoBox({
  tone = 0,
  ratio = 4 / 3,
  label,
  photo,
  style,
}: {
  tone?: number;
  ratio?: number | null;
  label?: string;
  photo?: number | string;
  style?: ViewStyle;
}) {
  const c = useColors();
  const tones = [c.brand, c.brandDeep, c.gold, c.brandSoft, c.goldSoft, c.lineStrong];
  const bg = tones[tone % tones.length];
  const dark = [0, 1, 5].includes(tone % tones.length);
  return (
    <View style={[{ aspectRatio: ratio ?? undefined, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {photo ? (
        <Image source={typeof photo === 'string' ? { uri: photo } : photo} contentFit="cover" transition={200} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      ) : label ? (
        <Text variant="overline" style={{ color: dark ? c.onBrand : c.onGold, opacity: 0.7 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
