import { Image } from 'expo-image';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { space, useColors } from '@/theme';
import { KategoriCizimi } from './kategori-cizimi';
import { Skeleton } from './skeleton';
import { Text } from './text';

/**
 * İşletme fotoğrafı. `photo` (uygulamadaki dosya ya da internet adresi) varsa expo-image ile
 * gösterilir; yüklenene kadar iskelet (shimmer) görünür. Foto yoksa sıcak kağıt tonu zemin üstünde
 * kategoriye göre elle çizilmiş simge ve "Fotoğraf yakında" notu: işletme fotoğraf yükleyene kadar
 * sayfa bitmiş görünsün. Ton (0-5) zemini değiştirir ki yan yana kutular aynı durmasın.
 */
export function PhotoBox({
  tone = 0,
  ratio = 4 / 3,
  label: _label,
  photo,
  style,
  categoryId,
  name,
  compact,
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
  const tones = [c.surfaceSunken, c.brandWash, c.goldSoft];
  const bg = tones[tone % tones.length];
  const ink = tone % tones.length === 2 ? c.goldText : c.brandText;
  return (
    <View
      accessibilityLabel={photo ? undefined : name ? `${name}, fotoğraf yakında` : undefined}
      style={[{ aspectRatio: ratio ?? undefined, backgroundColor: photo ? c.surfaceSunken : bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', gap: space[2] }, style]}>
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
      ) : compact ? (
        <KategoriCizimi categoryId={categoryId} size={28} color={ink} />
      ) : (
        <>
          <KategoriCizimi categoryId={categoryId} size={56} color={ink} />
          <Text variant="caption" style={{ color: ink, opacity: 0.8 }}>
            Fotoğraf yakında
          </Text>
        </>
      )}
    </View>
  );
}
