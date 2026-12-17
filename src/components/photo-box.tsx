import { Image } from 'expo-image';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useColors } from '@/theme';
import { Skeleton } from './skeleton';
import { Text } from './text';

/**
 * İşletme fotoğrafı. `photo` (uygulamadaki dosya ya da internet adresi) varsa expo-image ile
 * gösterilir; yüklenene kadar iskelet (shimmer) görünür. Foto yoksa renkli kutu.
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
  style?: StyleProp<ViewStyle>;
  /** Fotoğraf yoksa yer tutucunun simgesi için kategori. */
  categoryId?: string;
  /** Fotoğraf yoksa yer tutucuda gösterilecek ad. */
  name?: string;
  /** Küçük boyut (liste küçük resmi): yer tutucuda yalnızca simge. */
  compact?: boolean;
}) {
  const c = useColors();
  const [loaded, setLoaded] = useState(false);
  const tones = [c.brand, c.brandDeep, c.gold, c.brandSoft, c.goldSoft, c.lineStrong];
  const bg = tones[tone % tones.length];
  const dark = [0, 1, 5].includes(tone % tones.length);
  return (
    <View style={[{ aspectRatio: ratio ?? undefined, backgroundColor: photo ? c.surfaceSunken : bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {photo ? (
        <>
          <Image
            source={typeof photo === 'string' ? { uri: photo } : photo}
            contentFit="cover"
            transition={250}
            onLoad={() => setLoaded(true)}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          {loaded ? null : <Skeleton rounded={0} height="100%" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />}
        </>
      ) : label ? (
        <Text variant="overline" style={{ color: dark ? c.onBrand : c.onGold, opacity: 0.7 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
