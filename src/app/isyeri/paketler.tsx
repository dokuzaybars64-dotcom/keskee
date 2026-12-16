import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { OnizlemeNotu, OzellikSatiri } from '@/components/ekosistem/plan';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { formatDate } from '@/data';
import { ayEkle, etkinPaket, gunAnahtari, maviTik, paketAdi, paketAylik, paketYillik, tl, type Paket } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { haptics } from '@/lib/haptics';
import { radius, shadow, space, useColors } from '@/theme';

type Donem = 'aylik' | 'yillik';

/** Pakette ne var: her paket bir öncekinin her şeyini içerir. */
const ozellikler: { metin: string; paket: Paket }[] = [
  { metin: 'Mekan sayfası ve kampanya yayınlama', paket: 'ucretsiz' },
  { metin: 'Favoriye ekleyen müşteri sayısı', paket: 'ucretsiz' },
  { metin: 'Mavi tik (vergi levhası onaylıysa)', paket: 'pro' },
  { metin: 'Premium rozeti, listelerde öne çıkma', paket: 'pro' },
  { metin: 'Yeni kampanyada müşterilere bildirim', paket: 'pro' },
  { metin: 'Detaylı kampanya istatistikleri', paket: 'pro' },
  { metin: 'Ana sayfa vitrininde öne çıkan kampanya', paket: 'pro-plus' },
  { metin: 'Ödül çarkında işletmenize özel dilim', paket: 'pro-plus' },
  { metin: 'Öncelikli destek', paket: 'pro-plus' },
];

const sira: Paket[] = ['ucretsiz', 'pro', 'pro-plus'];
const icerir = (p: Paket, gereken: Paket) => sira.indexOf(p) >= sira.indexOf(gereken);

/** İşletme paketleri: Ücretsiz / Pro / Pro Plus karşılaştırması ve sahte satın alma (ödeme yok). */
export default function Paketler() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar, isletmeAyari, isletmeGuncelle } = useAyarlar();
  const { basvuru, business, durum } = useIsletmeHesabi();
  const [donem, setDonem] = useState<Donem>('aylik');
  if (user?.role !== 'isyeri') return <Redirect href="/giris" />;

  const id = business?.id ?? basvuru?.id;
  const ayar = isletmeAyari(id ?? '');
  const mevcut = id ? etkinPaket(ayar) : 'ucretsiz';
  const tik = maviTik(ayar, durum === 'onayli');

  const satinAl = (p: Paket) => {
    if (!id) return;
    const fiyat = donem === 'yillik' ? paketYillik(ayarlar, p) : paketAylik(ayarlar, p);
    Alert.alert(
      `${paketAdi[p]} paketine geç`,
      `${tl(fiyat)} / ${donem === 'yillik' ? 'yıl' : 'ay'}\n\nBu bir önizlemedir: ödeme alınmaz, paket hemen açılır.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Satın al (önizleme)',
          onPress: () => {
            isletmeGuncelle(id, { paket: p, paketBitis: gunAnahtari(ayEkle(donem === 'yillik' ? 12 : 1)) });
            haptics.success();
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <OnizlemeNotu metin="Satın almalar şimdilik önizlemedir; ödeme alınmaz. Faturalı ödeme için web üzerinden satın alma da planlanıyor." />

      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.xl, padding: space[4], gap: space[2] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="title3">Mevcut paket</Text>
          <Badge label={paketAdi[mevcut]} tone={mevcut === 'ucretsiz' ? 'neutral' : 'gold'} />
        </View>
        {ayar.kurucuUye && ayar.kurucuBitis ? (
          <Text variant="bodySm" color="brandText">
            Kurucu üyesiniz: ücretsiz Pro {formatDate(ayar.kurucuBitis)} tarihine kadar.
          </Text>
        ) : null}
        {mevcut !== 'ucretsiz' && ayar.paketBitis ? (
          <Text variant="bodySm" color="inkMuted">
            Yenileme: {formatDate(ayar.paketBitis)}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Icon ios="checkmark.seal.fill" md="verified" size={18} color={tik.var ? c.info : c.inkDisabled} />
          <Text variant="bodySm" color={tik.var ? 'info' : 'inkMuted'} style={{ flex: 1 }}>
            {tik.var
              ? 'Mavi tik mekan sayfanızda görünüyor.'
              : !tik.vergiOnayli
                ? 'Mavi tik için vergi levhanızın onaylanması gerekiyor.'
                : !tik.paketTamam
                  ? 'Mavi tik Pro ve Pro Plus paketlerinde.'
                  : 'Mavi tik yönetici tarafından kapatıldı.'}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: space[2] }}>
        <Chip label="Aylık" selected={donem === 'aylik'} onPress={() => setDonem('aylik')} />
        <Chip label={`Yıllık (%${ayarlar.fiyat.yillikIndirimYuzde} indirim)`} selected={donem === 'yillik'} onPress={() => setDonem('yillik')} />
      </View>

      {sira.map((p) => {
        const secili = mevcut === p;
        const vurgulu = p === 'pro';
        const fiyat = p === 'ucretsiz' ? 0 : donem === 'yillik' ? paketYillik(ayarlar, p) : paketAylik(ayarlar, p);
        return (
          <View
            key={p}
            style={[
              {
                borderWidth: vurgulu ? 2 : 1,
                borderColor: vurgulu ? c.gold : c.line,
                backgroundColor: vurgulu ? c.goldSoft : c.surfaceRaised,
                borderRadius: radius.xl,
                padding: space[4],
                gap: space[3],
              },
              vurgulu ? shadow.card : null,
            ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Text variant="title2" style={{ flex: 1 }}>
                {paketAdi[p]}
              </Text>
              {vurgulu ? <Badge label="En çok tercih edilen" tone="gold" /> : null}
            </View>
            <Text variant="title1" color={vurgulu ? 'goldText' : 'brandInk'}>
              {p === 'ucretsiz' ? 'Ücretsiz' : `${tl(fiyat)} / ${donem === 'yillik' ? 'yıl' : 'ay'}`}
            </Text>
            {p !== 'ucretsiz' && donem === 'yillik' ? (
              <Text variant="caption" color="inkMuted">
                Aylık {tl(Math.round((fiyat / 12) * 100) / 100)} karşılığı
              </Text>
            ) : null}
            <View style={{ gap: space[2] }}>
              {ozellikler.map((o) => (
                <OzellikSatiri key={o.metin} metin={o.metin} var={icerir(p, o.paket)} />
              ))}
            </View>
            {secili ? (
              <Button title="Mevcut paketiniz" variant="secondary" disabled />
            ) : p === 'ucretsiz' ? null : (
              <Button title={`${paketAdi[p]}'ya geç`} variant={vurgulu ? 'premium' : 'primary'} onPress={() => satinAl(p)} />
            )}
          </View>
        );
      })}

      {mevcut !== 'ucretsiz' && ayar.paket !== 'ucretsiz' ? (
        <Button
          title="Ücretsiz pakete dön (önizleme)"
          variant="text"
          onPress={() => id && isletmeGuncelle(id, { paket: 'ucretsiz', paketBitis: undefined })}
        />
      ) : null}
    </Screen>
  );
}
