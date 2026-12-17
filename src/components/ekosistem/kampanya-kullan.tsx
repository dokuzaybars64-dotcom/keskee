import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { anYazi, getDistrict, plusKilidi, type Business, type Campaign } from '@/data';
import { coinYaz } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useCuzdan } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { kasaKoduDogru } from '@/lib/kasa-qr';
import { space, useColors } from '@/theme';
import { QrOkuyucu } from './qr-okuyucu';

const tekKullanimlikKod = () => String(Math.floor(100000 + Math.random() * 900000));

type Adim = 'tara' | 'elle' | 'kod' | 'sonuc';

/**
 * Kampanya kullanımı. Müşteri kasadaki keskee QR'ını kamerayla okutur (okumazsa QR'ın altındaki
 * kasa kodunu yazar). Doğrulama modu işletme ayarından gelir: yalnızca QR ya da QR + müşterinin
 * tek kullanımlık kodu. Kasiyer onayı sunucu bağlanınca gerçek olacak. Kullanım coin kazandırır
 * (günlük limitlerle).
 */
export function KampanyaKullan({ business, campaign, buyuk }: { business: Business; campaign: Campaign; /** Kampanya sayfasındaki tam genişlik ana buton. */ buyuk?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { ayarlar, isletmeAyari } = useAyarlar();
  const { kazan, plusAktif } = useCuzdan();
  const [acik, setAcik] = useState(false);
  const [adim, setAdim] = useState<Adim>('tara');
  const [kod, setKod] = useState('');
  const [kasaKodu, setKasaKodu] = useState('');
  const [kasaHata, setKasaHata] = useState<string | undefined>();
  const [sonuc, setSonuc] = useState<{ miktar?: number; hata?: string; ilce?: number }>({});
  const mod = isletmeAyari(business.id).dogrulama;

  // Kampanya kullanımı yalnızca keskee üyesi işletmelerde (sahibi olan) ve müşteri hesabında.
  if (!business.ownerId || (user && user.role !== 'musteri')) return null;

  // Plus'a özel ya da erken erişimdeki kampanya: Plus olmayana kullanmak yerine Plus'a yönlendir.
  const kilit = plusKilidi(campaign, plusAktif(user?.id));
  if (kilit) {
    const git = () => router.push(user ? '/plus' : '/giris');
    const not = kilit.tur === 'ozel' ? 'Bu kampanyayı yalnızca keskee Plus üyeleri kullanabilir.' : `Herkese ${anYazi(kilit.acilis)} açılıyor; Plus üyeleri şimdiden kullanabilir.`;
    return buyuk ? (
      <View style={{ gap: space[2] }}>
        <Button title="Plus ile kullan" variant="premium" size="lg" icon={{ ios: 'crown.fill', md: 'workspace_premium' }} onPress={git} />
        <Text variant="caption" color="inkMuted">
          {not}
        </Text>
      </View>
    ) : (
      <Button title="Plus ile kullan" variant="outline" size="sm" style={{ alignSelf: 'flex-start', marginTop: space[1] }} onPress={git} />
    );
  }

  const ac = () => {
    if (!user) return router.push('/giris');
    setAdim(Platform.OS === 'web' ? 'elle' : 'tara');
    setSonuc({});
    setKasaKodu('');
    setKasaHata(undefined);
    setAcik(true);
  };

  const tamamla = () => {
    if (!user) return;
    const r = kazan(user.id, 'kampanya', { businessId: business.id, aciklama: `Kampanya: ${business.name}` });
    // İlk kez bu ilçede kampanya kullandıysa "yeni ilçe keşfi" ödülü (ilçe başına bir kez).
    const ilce = kazan(user.id, 'ilce', { districtId: business.districtId, aciklama: `Yeni ilçe keşfi: ${getDistrict(business.districtId)?.name ?? ''}` });
    setSonuc({ ...('miktar' in r ? { miktar: r.miktar } : { hata: r.hata }), ilce: 'miktar' in ilce ? ilce.miktar : undefined });
    setAdim('sonuc');
    haptics.success();
  };

  /** Kasa doğrulandı: moda göre tek kullanımlık koda ya da sonuca geç. */
  const kasaTamam = () => {
    if (mod === 'qr-kod') {
      setKod(tekKullanimlikKod());
      setAdim('kod');
    } else tamamla();
  };

  const elleOnayla = () => {
    if (!kasaKoduDogru(business.id, kasaKodu)) {
      haptics.medium();
      return setKasaHata('Kod tutmadı. QR’ın hemen altındaki 6 haneyi yaz.');
    }
    haptics.success();
    kasaTamam();
  };

  const kapat = () => setAcik(false);

  return (
    <>
      {buyuk ? (
        <Button title={user ? 'Kampanyayı kullan' : 'Kullanmak için giriş yap'} size="lg" icon={{ ios: 'qrcode.viewfinder', md: 'qr_code_scanner' }} onPress={ac} />
      ) : (
        <Button title={user ? 'Kampanyayı kullan' : 'Kullanmak için giriş yap'} variant="secondary" size="sm" style={{ alignSelf: 'flex-start', marginTop: space[1] }} onPress={ac} />
      )}
      <Modal visible={acik} animationType="slide" presentationStyle="fullScreen" onRequestClose={kapat}>
        {adim === 'tara' ? (
          <QrOkuyucu
            businessId={business.id}
            baslik={business.name}
            altBaslik={campaign.title}
            onOkundu={kasaTamam}
            onElle={() => setAdim('elle')}
            onKapat={kapat}
          />
        ) : (
          <View style={{ flex: 1, backgroundColor: c.surface, paddingTop: insets.top + space[6], paddingBottom: insets.bottom + space[4], paddingHorizontal: space[6], gap: space[4] }}>
            <Text variant="bodySm" color="inkMuted">
              {business.name} · {campaign.title}
            </Text>

            {adim === 'elle' ? (
              <>
                <Text variant="title1">Kasa kodunu yaz</Text>
                <Text color="inkMuted">Kasadaki keskee QR’ının hemen altında 6 haneli bir kod yazar. Harf ve rakamlardan oluşur.</Text>
                <TextField
                  label="Kasa kodu"
                  value={kasaKodu}
                  onChangeText={(t) => {
                    setKasaKodu(t);
                    setKasaHata(undefined);
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoFocus
                  maxLength={7}
                  placeholder="Örn. K7M 2QD"
                  error={kasaHata}
                  onSubmitEditing={elleOnayla}
                  returnKeyType="done"
                />
                <Button title="Onayla" size="lg" disabled={kasaKodu.replace(/\s/g, '').length < 6} onPress={elleOnayla} />
                {Platform.OS === 'web' ? null : <Button title="Kamerayla okut" variant="text" onPress={() => setAdim('tara')} />}
              </>
            ) : adim === 'kod' ? (
              <>
                <Text variant="title1">Kasiyere bu kodu söyle</Text>
                <Text variant="numeral" color="brandText" selectable style={{ fontSize: 56, lineHeight: 60, letterSpacing: 6 }}>
                  {kod}
                </Text>
                <Text color="inkMuted">Tek kullanımlık; 5 dakika geçerli. Kasiyer kendi ekranında onaylayınca kampanya kullanılmış sayılır.</Text>
                <Button title="Kasiyer onayladı (önizleme)" size="lg" onPress={tamamla} />
              </>
            ) : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                  <Icon ios="checkmark.seal.fill" md="verified" size={28} color={c.success} />
                  <Text variant="title1">Afiyet olsun</Text>
                </View>
                <Text color="inkMuted">Kampanya kullanıldı. Kasada indiriminin uygulandığını kontrol et.</Text>
                {sonuc.miktar ? (
                  <Text variant="numeral" color="goldText" style={{ fontSize: 44, lineHeight: 48 }}>
                    +{coinYaz(ayarlar, sonuc.miktar)}
                  </Text>
                ) : (
                  <Text variant="bodySm" color="inkMuted">
                    {sonuc.hata}
                  </Text>
                )}
                {sonuc.ilce ? (
                  <Text variant="bodySm" color="goldText">
                    {getDistrict(business.districtId)?.name} ilk keşfin: +{coinYaz(ayarlar, sonuc.ilce)} daha
                  </Text>
                ) : null}
              </>
            )}

            <View style={{ flex: 1 }} />
            <Button title={adim === 'sonuc' ? 'Tamam' : 'Vazgeç'} variant={adim === 'sonuc' ? 'primary' : 'outline'} size="lg" onPress={kapat} />
          </View>
        )}
      </Modal>
    </>
  );
}
