import { Text as RNText, type TextProps } from 'react-native';

import { typography, useColors, type Colors, type TypeStyle } from '@/theme';

type Props = TextProps & { variant?: TypeStyle; color?: keyof Colors };

/** Tasarım sistemindeki 12 yazı stilinden biriyle metin. */
export function Text({ variant = 'body', color = 'ink', style, ...rest }: Props) {
  const c = useColors();
  return <RNText {...rest} style={[typography[variant], { color: c[color] }, style]} />;
}
