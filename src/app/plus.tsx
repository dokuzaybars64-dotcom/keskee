import { LinearGradient } from 'expo-linear-gradient';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { CoinSimgesi } from '@/components/ekosistem/coin';
import { OnizlemeNotu, OzellikSatiri } from '@/components/ekosistem/plan';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { CampaignCard } from '@/components/cards';
import { formatDate, listCampaigns } from '@/data';
import { coinYaz, plusYillikTasarruf, tl } from '@/ekosistem/ayarlar';
import { useAyarlar, useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim, useCuzdan } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, shadow, space, useColors } from '@/theme';

type Plan = 'aylik' | 'yillik';

/** keskee Plus: müşteri premium üyeliği. Ayrıcalıklar ve fiyatlar yönetici ayarlarından; satın alma önizlemedir. */
export default function PlusEkrani() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { plusBaslat, plusIptal } = useCuzdan();
  const { userId, cuzdan, plus } = useBenimCuzdanim();
  const [plan, setPlan] = useState<Plan>('yillik');
  const acik = useBolgeAcik();
  if (!user) return <Redirect href="/giris" />;
  if (!userId) return <Redirect href="/" />;

  const carpan = String(a.kazanim.plusCarpan).replace('.', ',');
  const plusKampanyalari = listCampaigns({ acik }).filter((k) => k.plus);
  const ozelSayi = plusKampanyalari.filter((k) => k.plus === 'ozel').length;
  const erkenSayi = plusKampanyalari.length - ozelSayi;
  const ayricaliklar = [
    `Çarkta günde ${a.cark.plusGunluk} çevirme hakkı (ücretsiz üyelikte ${a.cark.ucretsizGunluk})`,
    `Tüm ${a.coin.ad} kazanımlarında ${carpan} kat`,
    `Her ay ${coinYaz(a, a.kazanim.plusAylikHediye)} hediye`,
    `Plus üyelerine özel kampanyalar${ozelSayi ? ` (şu an ${ozelSayi})` : ''}`,
    `Yeni kampanyaları herkesten ${a.plus.erkenSaat} saate kadar önce kullanma${erkenSayi ? ` (şu an ${erkenSayi})` : ''}`,
  ];

  const abone = (p: Plan | 'deneme') => {
    const fiyat = p === 'yillik' ? `${tl(a.fiyat.plusYillik)} / yıl` : p === 'aylik' ? `${tl(a.fiyat.plusAylik)} / ay` : `${a.fiyat.plusDenemeGun} gün ücretsiz`;
    Alert.alert('keskee Plus', `${fiyat}\n\nBu bir önizlemedir: gerçek ödeme alınmaz, üyelik hemen açılır.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: p === 'deneme' ? 'Denemeyi başlat' : 'Abone ol (önizleme)',
        onPress: () => {
          plusBaslat(userId, p);
          haptics.success();
        },
      },
    ]);
  };

  return (
    <Screen>
      <LinearGradient colors={[c.gold, c.goldSoft]} style={[{ borderRadius: radius.xl, padding: space[5], gap: space[2] }, shadow.card]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Icon ios="crown.fill" md="workspace_premium" color={c.onGold} />
          <Text variant="title1" style={{ color: c.onGold }}>
            keskee Plus
          </Text>
        </View>
        <Text style={{ color: c.onGold }}>Daha çok çark hakkı, daha hızlı {a.coin.ad}, her ay hediye.</Text>
        {plus && cuzdan.plus ? (
          <View style={{ marginTop: space[1] }}>
            <Badge label={`Üyesin · ${formatDate(cuzdan.plus.bitis)} tarihine kadar`} tone="success" />
          </View>
        ) : null}
      </LinearGradient>

      <OnizlemeNotu metin="Satın alma şimdilik önizlemedir; gerçek ödeme alınmaz ve kartından hiçbir ücret çekilmez." />

      <Section title="Ayrıcalıklar">
        <View style={{ gap: space[3] }}>
          {ayricaliklar.map((x) => (
            <OzellikSatiri key={x} metin={x} />
          ))}
        </View>
      </Section>

      {plusKampanyalari.length > 0 ? (
        <Section title={plus ? 'Senin için açık' : 'Plus ile açılanlar'} note={`${plusKampanyalari.length} kampanya`}>
          <View style={{ gap: space[4] }}>
            {plusKampanyalari.map((k) => (
              <CampaignCard key={k.id} campaign={k} />
            ))}
          </View>
        </Section>
      ) : null}

      {plus ? (
        <View style={{ gap: space[2] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
            <CoinSimgesi />
            <Text variant="bodySm" color="inkMuted">
              Bu ayın hediyesi bakiyene eklendi.
            </Text>
          </View>
          <Button
            title="Üyeliği iptal et (önizleme)"
            variant="text"
            onPress={() =>
              Alert.alert('Üyeliği iptal et', 'Plus ayrıcalıkların hemen kapanır.', [
                { text: 'Vazgeç', style: 'cancel' },
                { text: 'İptal et', style: 'destructive', onPress: () => plusIptal(userId) },
              ])
            }
          />
        </View>
      ) : (
        <Section title="Plan seç">
          <View style={{ gap: space[3] }}>
            <PlanKarti secili={plan === 'yillik'} onPress={() => setPlan('yillik')} baslik="Yıllık" fiyat={`${tl(a.fiyat.plusYillik)} / yıl`} alt={`Aylık ${tl(Math.round((a.fiyat.plusYillik / 12) * 100) / 100)} karşılığı`} rozet={plusYillikTasarruf(a) > 0 ? `%${plusYillikTasarruf(a)} tasarruf` : undefined} />
            <PlanKarti secili={plan === 'aylik'} onPress={() => setPlan('aylik')} baslik="Aylık" fiyat={`${tl(a.fiyat.plusAylik)} / ay`} alt="İstediğin zaman iptal et" />
          </View>
          <Button title="Abone ol" variant="premium" size="lg" onPress={() => abone(plan)} />
          {!cuzdan.denemeKullanildi && a.fiyat.plusDenemeGun > 0 ? (
            <Button title={`${a.fiyat.plusDenemeGun} gün ücretsiz dene`} variant="outline" onPress={() => abone('deneme')} />
          ) : null}
        </Section>
      )}

      <Text variant="caption" color="inkMuted">
        {a.coin.ad} parayla satın alınamaz, başka hesaba aktarılamaz ve süresi dolmaz. Çark her zaman ücretsizdir.
      </Text>
    </Screen>
  );
}

function PlanKarti({ secili, onPress, baslik, fiyat, alt, rozet }: { secili: boolean; onPress: () => void; baslik: string; fiyat: string; alt: string; rozet?: string }) {
  const c = useColors();
  return (
    <PressableScale
      haptic="selection"
      accessibilityRole="radio"
      accessibilityState={{ selected: secili }}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: secili ? 2 : 1, borderColor: secili ? c.gold : c.line, backgroundColor: secili ? c.goldSoft : c.surfaceRaised, borderRadius: radius.lg, padding: space[4] }}>
      <Icon ios={secili ? 'largecircle.fill.circle' : 'circle'} md={secili ? 'radio_button_checked' : 'radio_button_unchecked'} color={secili ? c.goldText : c.inkMuted} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Text variant="title3">{baslik}</Text>
          {rozet ? <Badge label={rozet} tone="gold" /> : null}
        </View>
        <Text variant="caption" color="inkMuted">
          {alt}
        </Text>
      </View>
      <Text variant="label">{fiyat}</Text>
    </PressableScale>
  );
}
