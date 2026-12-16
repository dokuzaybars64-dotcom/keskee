import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { formatYuzde, sansToplami, tl } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { radius, space, useColors } from '@/theme';
import type { AndroidSymbol } from 'expo-symbols';

/** Yönetici ana ekranındaki ekosistem ayarları kısayolları. */
export function EkosistemMenusu() {
  const { ayarlar: a } = useAyarlar();
  const aktif = a.cark.oduller.filter((o) => o.aktif).length;
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="title3">Ekosistem ayarları</Text>
      <Kisayol
        ios="slider.horizontal.3"
        md="tune"
        baslik="Genel ayarlar"
        alt={`Plus ${tl(a.fiyat.plusAylik)} · Pro ${tl(a.fiyat.proAylik)} · ${a.coin.ad}`}
        href="/yonetici/ayarlar"
      />
      <Kisayol ios="gift" md="redeem" baslik="Çark ödülleri" alt={`${aktif} aktif ödül · şans toplamı %${formatYuzde(sansToplami(a.cark.oduller))}`} href="/yonetici/cark" />
      <Kisayol ios="storefront" md="storefront" baslik="İşletme ayarları" alt="Paket, mavi tik, kurucu üye, ödül bedeli, doğrulama" href="/yonetici/isletmeler" />
    </View>
  );
}

function Kisayol({ ios, md, baslik, alt, href }: { ios: SFSymbol; md: AndroidSymbol; baslik: string; alt: string; href: string }) {
  const c = useColors();
  return (
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      onPress={() => router.push(href as Href)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], backgroundColor: c.surfaceRaised }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.brandWash, alignItems: 'center', justifyContent: 'center' }}>
        <Icon ios={ios} md={md} size={18} color={c.brandText} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label">{baslik}</Text>
        <Text variant="caption" color="inkMuted" numberOfLines={1}>
          {alt}
        </Text>
      </View>
      <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
    </PressableScale>
  );
}
