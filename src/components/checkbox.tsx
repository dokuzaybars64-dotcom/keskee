import { Pressable, View } from 'react-native';

import { radius, space, useColors } from '@/theme';
import { Text } from './text';

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
      <View
        style={{
          width: 22,
          height: 22,
          marginTop: 1,
          borderRadius: radius.sm / 2,
          borderWidth: 2,
          borderColor: checked ? c.brand : c.lineStrong,
          backgroundColor: checked ? c.brand : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {checked ? <Text variant="label" color="onBrand">✓</Text> : null}
      </View>
      <Text variant="bodySm" style={{ flex: 1 }}>
        {label}
      </Text>
    </Pressable>
  );
}
