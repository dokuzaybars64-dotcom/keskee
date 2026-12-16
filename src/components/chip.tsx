import { radius, space, useColors } from '@/theme';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      haptic={onPress ? 'selection' : false}
      style={{
        paddingHorizontal: space[4],
        height: 36,
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: selected ? c.brand : c.surfaceRaised,
        borderWidth: 1,
        borderColor: selected ? c.brand : c.line,
      }}>
      <Text variant="label" style={{ color: selected ? c.onBrand : c.ink }}>
        {label}
      </Text>
    </PressableScale>
  );
}
