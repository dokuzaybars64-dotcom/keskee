import { router } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { BelgeOnizleme } from '@/components/belge-alani';
import { Button } from '@/components/button';
import { GezinmeSatiri } from '@/components/ekosistem/plan';
import { HesapDurumu } from '@/components/isyeri/ortak';
import { PaketKarti } from '@/components/isyeri/paket-karti';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { getCategory, getDistrict } from '@/data';
import { useAuth } from '@/lib/auth';
import { durumEtiketi, useIsletmeHesabi } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';

/** İşletme bilgileri, vergi levhası ve hesap durumu; çıkış. */
export default function Isletmem() {
  const c = useColors();
  const { user, signOut } = useAuth();
  const { basvuru, business, durum, ad } = useIsletmeHesabi();
  const d = durumEtiketi[durum];
  const satirlar: [string, string | undefined][] = [
    ['İşletme', ad],
    ['Kategori', getCategory(basvuru?.categoryId ?? business?.categoryId ?? '')?.name],
    ['İlçe', getDistrict(basvuru?.districtId ?? business?.districtId ?? '')?.name],
    ['Vergi no', basvuru?.taxNo],
    ['Telefon', basvuru?.phone ?? business?.phone],
    ['E-posta', user?.email],
  ];

  return (
    <Screen>
      <HesapDurumu />
      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.xl, padding: space[4], gap: space[3] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="title3">Hesap durumu</Text>
          <Badge label={d.label} tone={d.tone} />
        </View>
        {satirlar
          .filter(([, v]) => !!v)
          .map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space[3] }}>
              <Text variant="bodySm" color="inkMuted">{k}</Text>
              <Text variant="bodySm" style={{ flexShrink: 1, textAlign: 'right' }}>{v}</Text>
            </View>
          ))}
      </View>

      <PaketKarti />

      <GezinmeSatiri altin baslik="Paketler" alt="Ücretsiz, Pro ve Pro Plus karşılaştırması, mavi tik" href="/isyeri/paketler" />
      <GezinmeSatiri simge="foto" baslik="Fotoğraflar" alt="Mekan fotoğraflarınızı yükleyin; onaylanınca sayfanızda görünür" href="/isyeri/fotograflar" />
      <GezinmeSatiri simge="qr" baslik="Kasa QR kodu" alt="Müşteri kampanyayı kullanırken okutur; masa kartı olarak yazdırın" href="/isyeri/qr" />

      <Section title="Vergi levhası">
        <BelgeOnizleme belge={basvuru?.document} />
      </Section>

      {business ? (
        <Button
          title="Mekan sayfamı görüntüle"
          variant="outline"
          onPress={() => router.push({ pathname: '/isletme/[slug]', params: { slug: business.slug } })}
        />
      ) : null}
      <Button
        title="Çıkış yap"
        variant="text"
        onPress={() => {
          signOut();
          router.replace('/giris');
        }}
      />
    </Screen>
  );
}