import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim } from '@/ekosistem/cuzdan';
import { radius, space, useColors } from '@/theme';

/** Coin simgesi (kripto çağrışımı olmasın diye yıldız). */
export function CoinSimgesi({ size = 16 }: { size?: number }) {
  const c = useColors();
  return <Icon ios="star.circle.fill" md="stars" size={size} color={c.goldText} />;
}

/** Küçük bakiye rozeti: dokununca KeePara sekmesine gider. Adı yönetici ayarından okunur. */
export function CoinRozeti() {
  const c = useColors();
  const { ayarlar } = useAyarlar();
  const { userId, cuzdan } = useBenimCuzdanim();
  if (!userId) return null;
  return (
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={`Bakiye: ${cuzdan.bakiye} ${ayarlar.coin.ad}`}
      onPress={() => router.navigate('/keepara' as Href)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: c.goldSoft, borderRadius: radius.pill, paddingHorizontal: space[3], paddingVertical: 6 }}>
      <CoinSimgesi />
      <Text variant="label" color="goldText">
        {cuzdan.bakiye.toLocaleString('tr-TR')} {ayarlar.coin.ad}
      </Text>
    </PressableScale>
  );
}

/** Büyük bakiye kartı (Hesabım). */
export function CoinKarti() {
  const c = useColors();
  const { ayarlar } = useAyarlar();
  const { cuzdan, plus } = useBenimCuzdanim();
  return (
    <View style={{ backgroundColor: c.goldSoft, borderRadius: radius.xl, padding: space[4], gap: space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <CoinSimgesi size={22} />
        <Text variant="label" color="goldText" style={{ flex: 1 }}>
          {ayarlar.coin.ad} bakiyen
        </Text>
        {plus ? (
          <Text variant="caption" color="goldText">
            Plus: {String(ayarlar.kazanim.plusCarpan).replace('.', ',')}x kazanım
          </Text>
        ) : null}
      </View>
      <Text variant="display" color="ink">
        {cuzdan.bakiye.toLocaleString('tr-TR')}
      </Text>
      <Text variant="caption" color="inkMuted">
        Süresi dolmaz. Parayla satılmaz, başka hesaba aktarılmaz; yalnızca keskee içinde ödüllerde kullanılır.
      </Text>
    </View>
  );
}
