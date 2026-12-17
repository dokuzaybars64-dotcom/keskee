import { radius, space, useColors } from '@/theme';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

/**
 * Seçim çipi. Seçili olan mürekkep (koyu) dolgulu, diğerleri ince kenarlı; köşeler hafif yuvarlak.
 * Kırmızıyı çiplerde değil, fiyat ve eylemlerde kullanıyoruz ki göz yorulmasın.
 */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      haptic={onPress ? 'selection' : false}
      style={{
        paddingHorizontal: space[3],
        height: 34,
        justifyContent: 'center',
        borderRadius: radius.sm,
        backgroundColor: selected ? c.ink : 'transparent',
        borderWidth: 1,
        borderColor: selected ? c.ink : c.line,
      }}>
      <Text variant="label" style={{ color: selected ? c.surface : c.ink }}>
        {label}
      </Text>
    </PressableScale>
  );
}

/** Sekme gibi metin seçici: seçili olanın altında kısa kırmızı çizgi. Ana sayfadaki kategori satırı. */
export function TabText({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      haptic="selection"
      hitSlop={6}
      style={{ paddingTop: space[1], paddingBottom: space[2], borderBottomWidth: 2, borderBottomColor: selected ? c.brand : 'transparent' }}>
      <Text variant={selected ? 'title3' : 'bodyLg'} style={{ color: selected ? c.ink : c.inkMuted }}>
        {label}
      </Text>
    </PressableScale>
  );
}
