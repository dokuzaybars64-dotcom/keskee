import type { AndroidSymbol } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';

import { radius, shadow, size, space, useColors } from '@/theme';
import { Icon, type SFSymbol } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

type Variant = 'primary' | 'secondary' | 'outline' | 'text' | 'premium';
type Size = 'lg' | 'md' | 'sm';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  /** İsteğe bağlı simge (başlığın solunda). */
  icon?: { ios: SFSymbol; md: AndroidSymbol };
};

export function Button({ title, onPress, variant = 'primary', size: sz = 'md', disabled, loading, style, icon }: Props) {
  const c = useColors();
  const [pressed, setPressed] = useState(false);
  const height = sz === 'lg' ? size.buttonHLg : sz === 'md' ? size.buttonHMd : size.buttonHSm;

  const palette = {
    primary: { bg: c.brand, bgPressed: c.brandPressed, fg: c.onBrand, border: 'transparent' },
    secondary: { bg: c.brandSoft, bgPressed: c.brandSoft, fg: c.brandText, border: 'transparent' },
    outline: { bg: 'transparent', bgPressed: c.brandWash, fg: c.brandText, border: c.brand },
    text: { bg: 'transparent', bgPressed: c.brandWash, fg: c.brandText, border: 'transparent' },
    premium: { bg: c.gold, bgPressed: c.gold, fg: c.onGold, border: 'transparent' },
  }[variant];
  const fg = disabled ? c.inkDisabled : palette.fg;

  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      haptic="light"
      disabled={disabled || loading}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.base,
        {
          height,
          paddingHorizontal: sz === 'sm' ? space[3] : space[5],
          borderRadius: sz === 'sm' ? radius.md : radius.lg,
          backgroundColor: disabled ? c.fillDisabled : pressed ? palette.bgPressed : palette.bg,
          borderColor: disabled ? 'transparent' : palette.border,
          opacity: pressed && variant === 'secondary' ? 0.85 : 1,
        },
        variant === 'primary' && !disabled && sz === 'lg' ? shadow.brand : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          {icon ? <Icon ios={icon.ios} md={icon.md} size={sz === 'sm' ? 16 : 18} color={fg} /> : null}
          <Text variant={sz === 'lg' ? 'buttonLg' : sz === 'sm' ? 'label' : 'button'} style={{ color: fg }}>
            {title}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, flexDirection: 'row' },
});
