import { SymbolView, type AndroidSymbol, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

export type SFSymbol = Extract<SymbolViewProps['name'], string>;

/**
 * Simge: iOS'ta SF Symbol, Android ve web'de Material Symbol (expo-symbols yazı tipi).
 * Emoji kullanılmaz.
 */
export function Icon({
  ios,
  md,
  size = 22,
  color,
  weight,
  style,
}: {
  ios: SFSymbol;
  md: AndroidSymbol;
  size?: number;
  color: ColorValue;
  weight?: SymbolViewProps['weight'];
  style?: StyleProp<ViewStyle>;
}) {
  return <SymbolView name={{ ios, android: md, web: md }} tintColor={color} size={size} weight={weight} style={style} />;
}
