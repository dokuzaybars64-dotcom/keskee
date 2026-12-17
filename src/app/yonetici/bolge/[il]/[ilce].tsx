import { Redirect, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { BolgeMiktarlari } from '@/components/yonetici/bolge-miktarlari';
import { YayinDugmesi, YayinRozeti } from '@/components/yonetici/bolge-yayin';
import { Kisayol } from '@/components/yonetici/ekosistem-menusu';
import { getIl } from '@/data/turkiye';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeIsletmeleri } from '@/ekosistem/bolge';
import { useAuth } from '@/lib/auth';
import { space } from '@/theme';

/** Yönetici: bir ilçe. KeePara miktarları (il ayarının üstüne) ve ilçedeki işletmeler. */
export default function IlceEkrani() {
  const { il: ilId, ilce: slug } = useLocalSearchParams<{ il: string; ilce: string }>();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const il = getIl(ilId ?? '');
  const ilce = il?.ilceler.find((x) => x.slug === slug);
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  if (!il || !ilce) return <Redirect href={'/yonetici/bolgeler' as Href} />;

  const isletmeler = bolgeIsletmeleri(il.id, ilce.id);
  const uyeler = isletmeler.filter((b) => b.ownerId);

  return (
    <Screen>
      <Stack.Screen options={{ title: `${ilce.ad}, ${il.ad}` }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <YayinRozeti ilId={il.id} ilceId={ilce.id} />
        <YayinDugmesi ilId={il.id} ilceId={ilce.id} ad={ilce.ad} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Badge label={isletmeler.length ? `${isletmeler.length} işletme` : 'Henüz işletme yok'} tone={isletmeler.length ? 'success' : 'neutral'} />
        {uyeler.length ? <Badge label={`${uyeler.length} üye iş yeri`} tone="brand" /> : null}
      </View>

      <Section title={`${a.coin.ad} miktarları`} overline="YALNIZCA BU İLÇE">
        <BolgeMiktarlari ilId={il.id} ilceId={ilce.id} ad={ilce.ad} />
      </Section>

      <Section title="Üye iş yerleri">
        {uyeler.length === 0 ? (
          <Text color="inkMuted">Bu ilçede üye iş yeri yok.</Text>
        ) : (
          <View style={{ gap: space[2] }}>
            {uyeler.map((b) => (
              <Kisayol key={b.id} ios="storefront" md="storefront" baslik={b.name} alt="Paket, mavi tik, ödül bedeli, doğrulama" href={`/yonetici/isletme/${b.id}`} />
            ))}
          </View>
        )}
        {isletmeler.length > uyeler.length ? (
          <Text variant="caption" color="inkMuted">
            Ayrıca {isletmeler.length - uyeler.length} üye olmayan popüler mekan listeleniyor.
          </Text>
        ) : null}
      </Section>
    </Screen>
  );
}
