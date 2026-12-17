import { Redirect, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { BolgeMiktarlari } from '@/components/yonetici/bolge-miktarlari';
import { YayinDugmesi, YayinRozeti } from '@/components/yonetici/bolge-yayin';
import { getIl, ilceAra, type Ilce } from '@/data/turkiye';
import { ozelMiktarSayisi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeIsletmeleri } from '@/ekosistem/bolge';
import { useAuth } from '@/lib/auth';
import { radius, space, useColors } from '@/theme';

/** Yönetici: bir il. Üstte ilin özeti ve KeePara miktarları, altta aranabilir ilçe listesi. */
export default function IlEkrani() {
  const { il: ilId } = useLocalSearchParams<{ il: string }>();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [miktarAcik, setMiktarAcik] = useState(false);
  const { ayarlar: a } = useAyarlar();
  const il = getIl(ilId ?? '');
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  if (!il) return <Redirect href={'/yonetici/bolgeler' as Href} />;

  const isletme = bolgeIsletmeleri(il.id).length;
  const ozel = ozelMiktarSayisi(a, il.id);
  const ilceler = ilceAra(il, q);

  return (
    <Screen>
      <Stack.Screen options={{ title: il.ad }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Badge label={`Plaka ${String(il.plaka).padStart(2, '0')}`} tone="neutral" />
        <Badge label={`${il.ilceler.length} ilçe`} tone="neutral" />
        <Badge label={isletme ? `${isletme} işletme` : 'Henüz işletme yok'} tone="neutral" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <YayinRozeti ilId={il.id} />
        <YayinDugmesi ilId={il.id} ad={il.ad} />
      </View>

      <Section title={`${a.coin.ad} miktarları`} overline="TÜM İL İÇİN">
        <PressableScale
          haptic="light"
          accessibilityRole="button"
          onPress={() => setMiktarAcik((x) => !x)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Text variant="bodySm" color="inkMuted" style={{ flex: 1 }}>
            {ozel ? `${ozel} miktar bu ile özel.` : 'Türkiye geneli miktarlar geçerli.'} İlçelerde ayrıca değiştirilebilir.
          </Text>
          <Text variant="label" color="brandText">
            {miktarAcik ? 'Kapat' : 'Düzenle'}
          </Text>
        </PressableScale>
        {miktarAcik ? <BolgeMiktarlari ilId={il.id} ad={il.ad} /> : null}
      </Section>

      <Section title="İlçeler">
        <TextField label="İlçe ara" value={q} onChangeText={setQ} autoCorrect={false} />
        <View style={{ gap: space[2] }}>
          {ilceler.map((x) => (
            <IlceSatiri key={x.id} ilce={x} />
          ))}
          {ilceler.length === 0 ? <Text color="inkMuted">Sonuç yok.</Text> : null}
        </View>
      </Section>
    </Screen>
  );
}

function IlceSatiri({ ilce }: { ilce: Ilce }) {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const isletme = bolgeIsletmeleri(ilce.ilId, ilce.id).length;
  const ozel = ozelMiktarSayisi(a, ilce.id);
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, paddingHorizontal: space[4], paddingVertical: space[3], gap: space[2], backgroundColor: c.surfaceRaised }}>
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={ilce.ad}
      onPress={() => router.push(`/yonetici/bolge/${ilce.ilId}/${ilce.slug}` as Href)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label">{ilce.ad}</Text>
        {isletme ? (
          <Text variant="caption" color="inkMuted">
            {isletme} işletme
          </Text>
        ) : null}
      </View>
      {ozel ? <Badge label={`${ozel} özel`} tone="gold" /> : null}
      <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
    </PressableScale>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <YayinRozeti ilId={ilce.ilId} ilceId={ilce.id} />
      <YayinDugmesi ilId={ilce.ilId} ilceId={ilce.id} ad={ilce.ad} />
    </View>
    </View>
  );
}
