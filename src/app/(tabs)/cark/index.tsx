import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Modal, useWindowDimensions, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Carki, DONUS_SURESI, type CarkiRef } from '@/components/cark/carki';
import { CoinRozeti } from '@/components/ekosistem/coin';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { getBusiness } from '@/data';
import { carkAcik, coinYaz, formatYuzde, odulAdi, odulKisa, odulTuruEtiketi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim, useCuzdan } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { kuponDurumu, sonrakiHakMetni, useCark, type CevirmeSonucu } from '@/lib/cark';
import { haptics } from '@/lib/haptics';
import { radius, shadow, space, useColors } from '@/theme';

/** Günlük ücretsiz çark: hak sayısı, ödüller ve çıkma şansları yönetici ayarlarından gelir. */
export default function CarkEkrani() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { ayarlar } = useAyarlar();
  const { ekHakAl } = useCuzdan();
  const { userId, plus, hak } = useBenimCuzdanim();
  const { dilimler, hesap, cevir, hakkiYenile } = useCark();
  const carki = useRef<CarkiRef>(null);
  const [donuyor, setDonuyor] = useState(false);
  const [sonuc, setSonuc] = useState<CevirmeSonucu | null>(null);
  const [, setSaat] = useState(0);
  const boyut = Math.min(width - space[4] * 2, 340);
  const acik = carkAcik(ayarlar);
  const aktif = hesap(userId).kuponlar.filter((k) => kuponDurumu(k) === 'aktif').length;
  const k = ayarlar.cark;

  // Geri sayım dakikada bir yenilensin.
  useEffect(() => {
    const t = setInterval(() => setSaat((s) => s + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  const cevirBas = () => {
    if (!userId || donuyor || !acik) return;
    const s = cevir(userId);
    if (!s) return;
    setDonuyor(true);
    haptics.medium();
    carki.current?.cevir(s.dilim);
    setTimeout(() => {
      const r = s.uygula();
      setDonuyor(false);
      if (r.odul.tur === 'tekrar') haptics.light();
      else haptics.success();
      setSonuc(r);
    }, DONUS_SURESI + 150);
  };

  // Çarka dokunmak Çevir düğmesiyle aynı kuralları uygular; çevrilemiyorsa nedenini gösterir.
  const carkaDokun = () => {
    if (donuyor) return;
    if (!acik) return Alert.alert('Çark kapalı', 'Çark şu an açık değil.');
    if (!user) return router.push('/giris');
    if (hak.kalan <= 0) return Alert.alert('Hakkın kalmadı', `Bugünkü haklarını kullandın. Yeni hakların: ${sonrakiHakMetni()}`);
    cevirBas();
  };

  const ekHak = () => {
    if (!userId) return;
    const r = ekHakAl(userId);
    if ('hata' in r) Alert.alert('Ek hak alınamadı', r.hata);
    else haptics.success();
  };

  return (
    <Screen>
      <View style={{ gap: space[2] }}>
        <Text variant="title2" color="brandInk">
          Günlük ücretsiz çark
        </Text>
        <Text color="inkMuted">
          Her gün {k.ucretsizGunluk} ücretsiz çevirme hakkın var{k.plusGunluk > k.ucretsizGunluk ? `, keskee Plus üyelerine ${k.plusGunluk}` : ''}. Çark ücretsizdir, parayla çevrilmez.
        </Text>
        <CoinRozeti />
      </View>

      <View style={{ alignItems: 'center' }}>
        <Carki ref={carki} boyut={boyut} onDokun={carkaDokun} dilimler={dilimler.map((d) => ({ id: d.odul.id, kisa: odulKisa(ayarlar, d.odul), ad: odulAdi(ayarlar, d.odul), tur: d.odul.tur }))} />
      </View>

      {!acik ? (
        <Bilgi ikon={{ ios: 'calendar', md: 'event' }} baslik="Çark şu an kapalı" metin={k.baslangic ? `Çark ${k.baslangic}${k.bitis ? ` – ${k.bitis}` : ''} arasında açık.` : 'Yakında yeniden açılacak.'} />
      ) : !user ? (
        <View style={{ gap: space[2] }}>
          <Button title="Çevirmek için giriş yap" size="lg" onPress={() => router.push('/giris')} />
          <Text variant="caption" color="inkMuted" style={{ textAlign: 'center' }}>
            Hesabın yoksa ücretsiz kayıt olabilirsin.
          </Text>
        </View>
      ) : hak.kalan > 0 || donuyor ? (
        <View style={{ gap: space[2] }}>
          <View style={[{ borderRadius: radius.pill }, !donuyor && shadow.brand]}>
            <Button title={donuyor ? 'Çark dönüyor…' : 'Çarkı çevir'} size="lg" icon={{ ios: 'sparkles', md: 'auto_awesome' }} disabled={donuyor} onPress={cevirBas} />
          </View>
          <Text variant="caption" color="inkMuted" style={{ textAlign: 'center' }}>
            Bugün kalan hakkın: {hak.kalan}
            {hak.ekHak > 0 ? ` (${hak.ekHak} ek hak dahil)` : ''}
          </Text>
        </View>
      ) : (
        <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[4], gap: space[2], alignItems: 'center' }}>
          <Icon ios="clock" md="schedule" color={c.inkMuted} />
          <Text variant="label">Bugünkü haklarını kullandın</Text>
          <Text variant="bodySm" color="inkMuted">
            Yeni hakların: {sonrakiHakMetni()}
          </Text>
          {k.coinleEkHak ? (
            <Button title={`${coinYaz(ayarlar, k.ekHakBedeli)} ile 1 ek hak`} variant="secondary" size="sm" onPress={ekHak} />
          ) : null}
          {!plus && k.plusGunluk > k.ucretsizGunluk ? (
            <Button title={`Plus ile günde ${k.plusGunluk} hak`} variant="text" size="sm" onPress={() => router.push('/plus' as Href)} />
          ) : null}
        </View>
      )}

      <Section title="Ödüller ve çıkma şansları" overline="ŞEFFAF ÇARK">
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
          {dilimler.map((d, i) => {
            const isletme = d.odul.businessId ? getBusiness(d.odul.businessId) : undefined;
            return (
              <View
                key={d.odul.id}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: c.line, opacity: d.tukendi ? 0.55 : 1 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="label">{odulAdi(ayarlar, d.odul)}</Text>
                  <Text variant="caption" color="inkMuted">
                    {[odulTuruEtiketi[d.odul.tur], isletme?.name, d.tukendi ? 'Tükendi' : d.odul.stok != null ? `Kalan ${d.odul.stok}` : null].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <Badge label={`%${formatYuzde(d.sans)}`} tone={d.odul.tur === 'tekrar' ? 'neutral' : d.odul.tur === 'plus-gunu' ? 'gold' : 'brand'} />
              </View>
            );
          })}
        </View>
        <Text variant="caption" color="inkMuted">
          Stoku biten ödülün şansı “Tekrar dene” dilimine eklenir. İşyeri ödülleri 7 gün içinde kullanılmalıdır.
        </Text>
      </Section>

      {user ? (
        <PressableScale
          haptic="light"
          accessibilityRole="button"
          onPress={() => router.push('/oduller' as Href)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4] }}>
          <Icon ios="gift.fill" md="redeem" color={c.brand} />
          <View style={{ flex: 1 }}>
            <Text variant="title3">Ödüllerim</Text>
            <Text variant="caption" color="inkMuted">
              {aktif > 0 ? `${aktif} kullanılabilir ödülün var` : 'Kazandığın işyeri ödülleri burada'}
            </Text>
          </View>
          <Icon ios="chevron.right" md="chevron_right" color={c.inkMuted} size={18} />
        </PressableScale>
      ) : null}

      {__DEV__ && userId && hak.kalan === 0 && !donuyor ? (
        <Button title="Deneme: bugünkü hakları yenile" variant="text" size="sm" onPress={() => hakkiYenile(userId)} />
      ) : null}

      <SonucPenceresi sonuc={sonuc} kapat={() => setSonuc(null)} />
    </Screen>
  );
}

function Bilgi({ ikon, baslik, metin }: { ikon: { ios: 'calendar'; md: 'event' }; baslik: string; metin: string }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[4], gap: space[1], alignItems: 'center' }}>
      <Icon ios={ikon.ios} md={ikon.md} color={c.inkMuted} />
      <Text variant="label">{baslik}</Text>
      <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
        {metin}
      </Text>
    </View>
  );
}

function SonucPenceresi({ sonuc, kapat }: { sonuc: CevirmeSonucu | null; kapat: () => void }) {
  const c = useColors();
  const { ayarlar } = useAyarlar();
  const kazandi = !!sonuc && sonuc.odul.tur !== 'tekrar';
  const kupon = sonuc?.kupon;
  const isletme = kupon ? getBusiness(kupon.businessId) : undefined;
  const aciklama =
    sonuc?.odul.tur === 'coin'
      ? `${ayarlar.coin.ad} bakiyene eklendi.`
      : sonuc?.odul.tur === 'plus-gunu'
        ? 'keskee Plus üyeliğine eklendi; ayrıcalıkların hemen açıldı.'
        : 'Ödülünü 7 gün içinde kullan. Mekanda kasaya kodunu göstermen yeterli.';
  return (
    <Modal visible={!!sonuc} transparent animationType="fade" onRequestClose={kapat}>
      <View style={{ flex: 1, backgroundColor: c.scrim, justifyContent: 'center', padding: space[6] }}>
        <View style={{ backgroundColor: c.surface, borderRadius: radius.xl, padding: space[6], gap: space[3], alignItems: 'center' }}>
          <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: kazandi ? c.goldSoft : c.surfaceSunken }}>
            <Icon ios={kazandi ? 'gift.fill' : 'arrow.clockwise'} md={kazandi ? 'redeem' : 'refresh'} size={30} color={kazandi ? c.goldText : c.inkMuted} />
          </View>
          {kazandi && sonuc ? (
            <>
              <Text variant="title1" color="brandInk">
                Kazandın!
              </Text>
              <Text variant="title3" style={{ textAlign: 'center' }}>
                {sonuc.ad}
              </Text>
              {isletme ? <Text color="inkMuted">{isletme.name}</Text> : null}
              <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
                {aciklama}
              </Text>
              <View style={{ alignSelf: 'stretch', gap: space[2], marginTop: space[2] }}>
                {kupon ? (
                  <Button
                    title="Ödüllerime git"
                    size="lg"
                    onPress={() => {
                      kapat();
                      router.push('/oduller' as Href);
                    }}
                  />
                ) : null}
                <Button title={kupon ? 'Kapat' : 'Harika'} variant={kupon ? 'text' : 'primary'} onPress={kapat} />
              </View>
            </>
          ) : (
            <>
              <Text variant="title2">Bu sefer olmadı</Text>
              <Text color="inkMuted" style={{ textAlign: 'center' }}>
                Hakkın kaldıysa tekrar çevirebilirsin; yoksa yarın yeni hakların gelir.
              </Text>
              <Button title="Tamam" style={{ alignSelf: 'stretch', marginTop: space[2] }} onPress={kapat} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
