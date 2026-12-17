import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { radius, space, useColors } from '@/theme';

/** Paket / abonelik ekranlarında "önizleme, ödeme yok" uyarısı. */
export function OnizlemeNotu({ metin }: { metin: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space[2], alignItems: 'flex-start', backgroundColor: c.infoSoft, borderRadius: radius.lg, padding: space[3] }}>
      <Icon ios="info.circle.fill" md="info" size={18} color={c.info} />
      <Text variant="bodySm" color="info" style={{ flex: 1 }}>
        {metin}
      </Text>
    </View>
  );
}

/** Ayrıcalık satırı: pakette varsa onay, yoksa çizgi. */
export function OzellikSatiri({ metin, var: varMi = true }: { metin: string; var?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space[2], alignItems: 'flex-start', opacity: varMi ? 1 : 0.45 }}>
      <Icon ios={varMi ? 'checkmark.circle.fill' : 'minus.circle'} md={varMi ? 'check_circle' : 'remove_circle_outline'} size={18} color={varMi ? c.success : c.inkMuted} />
      <Text variant="bodySm" style={{ flex: 1, textDecorationLine: varMi ? 'none' : 'line-through' }}>
        {metin}
      </Text>
    </View>
  );
}

/** Listeye gömülü gezinme satırı (simge, başlık, alt yazı, ok). */
const SIMGE = {
  izgara: { ios: 'square.grid.2x2', md: 'dashboard' },
  qr: { ios: 'qrcode', md: 'qr_code_2' },
  foto: { ios: 'photo.on.rectangle', md: 'photo_library' },
} as const;

export function GezinmeSatiri({ baslik, alt, href, altin, simge = 'izgara' }: { baslik: string; alt: string; href: string; altin?: boolean; simge?: keyof typeof SIMGE }) {
  const c = useColors();
  return (
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      onPress={() => router.push(href as Href)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        borderWidth: 1,
        borderColor: altin ? c.gold : c.line,
        backgroundColor: altin ? c.goldSoft : c.surfaceRaised,
        borderRadius: radius.lg,
        padding: space[4],
      }}>
      <Icon ios={altin ? 'crown.fill' : SIMGE[simge].ios} md={altin ? 'workspace_premium' : SIMGE[simge].md} color={altin ? c.goldText : c.brand} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title3">{baslik}</Text>
        <Text variant="caption" color="inkMuted">
          {alt}
        </Text>
      </View>
      <Icon ios="chevron.right" md="chevron_right" color={c.inkMuted} size={18} />
    </PressableScale>
  );
}
