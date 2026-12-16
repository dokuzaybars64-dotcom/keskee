import { Redirect, router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { etkinPaket, maviTik, paketAdi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useYonetilenIsletmeler } from '@/ekosistem/isletme-listesi';
import { useAuth } from '@/lib/auth';
import { radius, space, useColors } from '@/theme';

/** Yönetici: üye işletmeler ve her birinin paketi, mavi tiki, kurucu üyeliği. */
export default function IsletmeAyarlari() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar, isletmeAyari } = useAyarlar();
  const liste = useYonetilenIsletmeler();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const kurucu = Object.values(ayarlar.isletmeler).filter((i) => i.kurucuUye).length;

  return (
    <Screen>
      <Text color="inkMuted">
        Kurucu üye: {kurucu} / {ayarlar.kurucu.kontenjan} işyeri. Bir işletmeye dokunarak paketini, ödül bedeli modunu, kampanya doğrulamasını ve mavi tikini ayarlayın.
      </Text>
      <View style={{ gap: space[3] }}>
        {liste.map((x) => {
          const ayar = isletmeAyari(x.id);
          const paket = etkinPaket(ayar);
          const tik = maviTik(ayar, x.vergiOnayli);
          return (
            <PressableScale
              key={x.id}
              haptic="light"
              accessibilityRole="button"
              accessibilityLabel={`${x.ad}, ${paketAdi[paket]}`}
              onPress={() => router.push(`/yonetici/isletme/${x.id}` as Href)}
              style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[2], backgroundColor: c.surfaceRaised }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                <Text variant="title3" style={{ flexShrink: 1 }}>
                  {x.ad}
                </Text>
                {tik.var ? <Icon ios="checkmark.seal.fill" md="verified" size={18} color={c.info} /> : null}
                <View style={{ flex: 1 }} />
                <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[1] }}>
                <Badge label={paketAdi[paket]} tone={paket === 'ucretsiz' ? 'neutral' : 'gold'} />
                {ayar.kurucuUye ? <Badge label="Kurucu üye" tone="brand" /> : null}
                <Badge label={ayar.odulBedeli === 'ortak' ? 'Ödül: ortak' : 'Ödül: işyeri'} tone="info" />
                <Badge label={ayar.dogrulama === 'qr' ? 'Yalnızca QR' : 'QR + kod'} tone="neutral" />
                {!x.vergiOnayli ? <Badge label="Levha onaysız" tone="warning" /> : null}
                {ayar.maviTikKapali ? <Badge label="Mavi tik kapalı" tone="danger" /> : null}
              </View>
            </PressableScale>
          );
        })}
      </View>
    </Screen>
  );
}
