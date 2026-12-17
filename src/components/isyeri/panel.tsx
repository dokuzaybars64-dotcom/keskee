import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { getCategory, getDistrict, isLive } from '@/data';
import { durumEtiketi, useIsletmeHesabi } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';
import { HesapDurumu, KampanyaSatiri, Stat, useKampanyalarim } from './ortak';

/** İş yeri modunun ana ekranı. */
export function BusinessPanel() {
  const c = useColors();
  const { basvuru, business, durum, ad } = useIsletmeHesabi();
  const all = useKampanyalarim();
  const districtId = basvuru?.districtId ?? business?.districtId;
  const categoryId = basvuru?.categoryId ?? business?.categoryId;
  const d = durumEtiketi[durum];

  return (
    <Screen>
      <LinearGradient
        colors={[c.brand, c.brandDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: radius.xl, padding: space[5], gap: space[2] }}>
        <Text variant="caption" style={{ color: c.onBrand, opacity: 0.85 }}>
          keskee İş Yeri
        </Text>
        <Text variant="title1" style={{ color: c.onBrand }}>
          {ad}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], flexWrap: 'wrap' }}>
          <Text variant="bodySm" style={{ color: c.onBrand, opacity: 0.9 }}>
            {[getCategory(categoryId ?? '')?.name, getDistrict(districtId ?? '')?.name].filter(Boolean).join(' · ')}
          </Text>
          <Badge label={d.label} tone={durum === 'onayli' ? 'gold' : d.tone} />
        </View>
      </LinearGradient>

      <HesapDurumu />

      <View style={{ flexDirection: 'row', gap: space[3] }}>
        <Stat label="Yayında" value={all.filter(isLive).length} />
        <Stat label="Onay bekleyen" value={all.filter((k) => k.status === 'onay-bekliyor').length} />
        <Stat label="Favorileyen" value={basvuru?.favoriteCount ?? 0} />
      </View>

      <Button
        title={durum === 'onayli' ? 'Yeni kampanya oluştur' : 'Taslak kampanya hazırla'}
        size="lg"
        icon={{ ios: 'plus', md: 'add' }}
        onPress={() => router.push('/isyeri/kampanya-yeni')}
      />
      {durum === 'onayli' ? (
        <Button title="Kasa QR kodu" variant="outline" icon={{ ios: 'qrcode', md: 'qr_code_2' }} onPress={() => router.push('/isyeri/qr' as Href)} />
      ) : null}

      <Section title="Son kampanyalar">
        {all.length === 0 ? (
          <Text color="inkMuted">Henüz kampanyanız yok. İlk kampanyanızı oluşturun.</Text>
        ) : (
          all.slice(0, 3).map((k) => <KampanyaSatiri key={k.id} k={k} />)
        )}
        {all.length > 3 ? <Button title="Tüm kampanyalarım" variant="text" onPress={() => router.navigate('/kampanyalarim' as Href)} /> : null}
      </Section>
    </Screen>
  );
}
