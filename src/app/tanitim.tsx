import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmasyaCizgi } from '@/components/amasya-cizgi';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { districts } from '@/data';
import { bolgeKazanimi, coinYaz } from '@/ekosistem/ayarlar';
import { useAyarlar, useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { bolgeOf } from '@/ekosistem/cuzdan';
import { ANAHTAR, depo } from '@/ekosistem/depo';
import { useAuth } from '@/lib/auth';
import { useBildirim } from '@/lib/bildirim';
import { haptics } from '@/lib/haptics';
import { MAX_WIDTH, space, useColors } from '@/theme';

type Adim = 'ilce' | 'bildirim' | 'keepara';

/**
 * İlk açılış tanıtımı (bir kez gösterilir, atlanabilir): ilçe seçimi, bildirim izni (doğru anda,
 * neden istendiği söylenerek) ve kayıt hediyesi KeePara. Web'de bildirim adımı yok.
 */
export default function Tanitim() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { ilce, setDistrict } = useAuth();
  const acik = useBolgeAcik();
  const { ac } = useBildirim();
  const { ayarlar } = useAyarlar();
  const adimlar: Adim[] = Platform.OS === 'web' ? ['ilce', 'keepara'] : ['ilce', 'bildirim', 'keepara'];
  const [i, setI] = useState(0);
  const [secili, setSecili] = useState<string | undefined>(ilce);
  const adim = adimlar[i];
  const bolge = bolgeOf(secili);
  const k = bolgeKazanimi(ayarlar, bolge.ilId, bolge.ilceId);

  const bitir = (sonra?: Href) => {
    void depo.yaz(ANAHTAR.tanitim, true);
    if (secili) setDistrict(secili);
    router.back();
    if (sonra) setTimeout(() => router.push(sonra), 50);
  };
  const ileri = () => {
    haptics.light();
    if (adim === 'ilce' && secili) setDistrict(secili);
    if (i < adimlar.length - 1) setI(i + 1);
    else bitir();
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface, paddingTop: insets.top + space[3], paddingBottom: insets.bottom + space[4] }}>
      <View style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', flex: 1, paddingHorizontal: space[4] }}>
        {/* İlerleme ve Atla */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <View style={{ flex: 1, flexDirection: 'row', gap: space[1] }}>
            {adimlar.map((a, n) => (
              <View key={a} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: n <= i ? c.brand : c.line }} />
            ))}
          </View>
          <PressableScale accessibilityRole="button" haptic="light" hitSlop={10} onPress={() => bitir()}>
            <Text variant="label" color="inkMuted">
              Atla
            </Text>
          </PressableScale>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: space[8], gap: space[4] }}>
          {adim === 'ilce' ? (
            <>
              <AmasyaCizgi />
              <Text variant="display">Hangi ilçedesin?</Text>
              <Text variant="bodyLg" color="inkMuted">
                Merkez’den Hamamözü’ne, kampanyaları önce senin ilçenden göstereceğiz. Sonra Hesabım’dan değiştirebilirsin.
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[2] }}>
                {districts.map((d) => (
                  <Chip key={d.id} label={acik(d.id) ? d.name : `${d.name} · yakında`} selected={secili === d.id} onPress={() => setSecili(secili === d.id ? undefined : d.id)} />
                ))}
              </View>
              <Text variant="caption" color="inkMuted">
                Seçmezsen tüm Amasya’yı görürsün.
              </Text>
            </>
          ) : adim === 'bildirim' ? (
            <>
              <Text variant="numeral" color="brandText" style={{ fontSize: 56, lineHeight: 58 }}>
                %30
              </Text>
              <Text variant="display">Kampanya çıkınca haberin olsun</Text>
              <Text variant="bodyLg" color="inkMuted">
                İlçende ya da favori mekanlarında yeni kampanya açılınca, bir de favorindeki kampanya bitmek üzereyken haber veririz. Günde birkaç bildirimi geçmez.
              </Text>
              <Text variant="caption" color="inkMuted">
                Ne zaman istersen Hesabım’dan kapatabilirsin.
              </Text>
            </>
          ) : (
            <>
              <Text variant="numeral" color="goldText" style={{ fontSize: 56, lineHeight: 58 }}>
                +{k.kayit}
              </Text>
              <Text variant="display">{ayarlar.coin.ad} biriktir, ödüle çevir</Text>
              <Text variant="bodyLg" color="inkMuted">
                Kayıt olunca +{coinYaz(ayarlar, k.kayit)} hediye. Her gün uğrayınca, kampanya kullanınca ve sevdiğin mekana yorum yazınca da kazanırsın; mağazada kahve, tatlı ve indirimle değiştirirsin.
              </Text>
              <Text variant="caption" color="inkMuted">
                {ayarlar.coin.ad} parayla satılmaz, süresi dolmaz.
              </Text>
            </>
          )}
        </ScrollView>

        <View style={{ gap: space[2] }}>
          {adim === 'bildirim' ? (
            <>
              <Button
                title="Bildirimlere izin ver"
                size="lg"
                onPress={async () => {
                  await ac(true);
                  ileri();
                }}
              />
              <Button title="Şimdi değil" variant="text" onPress={ileri} />
            </>
          ) : adim === 'keepara' ? (
            <>
              <Button title={`Kayıt ol, +${k.kayit} al`} size="lg" onPress={() => bitir('/giris?mod=kayit' as Href)} />
              <Button title="Önce bir bakayım" variant="text" onPress={() => bitir()} />
            </>
          ) : (
            <Button title={secili ? 'Devam' : 'Tüm Amasya ile devam'} size="lg" onPress={ileri} />
          )}
        </View>
      </View>
    </View>
  );
}
