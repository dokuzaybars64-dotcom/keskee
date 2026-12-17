import type { AndroidSymbol } from 'expo-symbols';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { radius, space, useColors } from '@/theme';

/**
 * Yönetici panelindeki gezinme satırı: simge, başlık, alt yazı ve isteğe bağlı sayaç
 * (ör. onay bekleyen gönderi sayısı). Her satır ayrı bir sayfa açar.
 */
export function Kisayol({ ios, md, baslik, alt, href, sayi }: { ios: SFSymbol; md: AndroidSymbol; baslik: string; alt: string; href: string; sayi?: number }) {
  const c = useColors();
  const vurgu = !!sayi && sayi > 0;
  return (
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={vurgu ? `${baslik}, ${sayi} bekleyen` : baslik}
      onPress={() => router.push(href as Href)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: 1, borderColor: vurgu ? c.brand : c.line, borderRadius: radius.lg, padding: space[4], backgroundColor: c.surfaceRaised }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.brandWash, alignItems: 'center', justifyContent: 'center' }}>
        <Icon ios={ios} md={md} size={18} color={c.brandText} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label">{baslik}</Text>
        <Text variant="caption" color="inkMuted" numberOfLines={1}>
          {alt}
        </Text>
      </View>
      {vurgu ? (
        <View style={{ minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="caption" color="onBrand">
            {sayi}
          </Text>
        </View>
      ) : null}
      <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
    </PressableScale>
  );
}
