import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { radius, shadow, size, space, useColors } from '@/theme';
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
};

export function Button({ title, onPress, variant = 'primary', size: sz = 'md', disabled, loading, style }: Props) {
  const c = useColors();
  const height = sz === 'lg' ? size.buttonHLg : sz === 'md' ? size.buttonHMd : size.buttonHSm;

  const palette = {
    primary: { bg: c.brand, bgPressed: c.brandPressed, fg: c.onBrand, border: 'transparent' },
    secondary: { bg: c.brandSoft, bgPressed: c.brandSoft, fg: c.brandText, border: 'transparent' },
    outline: { bg: 'transparent', bgPressed: c.brandWash, fg: c.brandText, border: c.brand },
    text: { bg: 'transparent', bgPressed: c.brandWash, fg: c.brandText, border: 'transparent' },
    premium: { bg: c.gold, bgPressed: c.gold, fg: c.onGold, border: 'transparent' },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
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
        <Text
          variant={sz === 'lg' ? 'buttonLg' : sz === 'sm' ? 'label' : 'button'}
          style={{ color: disabled ? c.inkDisabled : palette.fg }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, flexDirection: 'row' },
});
