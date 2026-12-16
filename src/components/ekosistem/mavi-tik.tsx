import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/**
 * Doğrulanmış işletme işareti (mavi tik). Fotoğraf üstünde de okunsun diye sabit mavi zemin ve
 * beyaz onay. Görünüp görünmeyeceğine `useIsletmeRozeti` karar verir.
 */
export function MaviTik({ size = 18 }: { size?: number }) {
  return (
    <View accessible accessibilityLabel="Doğrulanmış işletme" accessibilityRole="image" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3 2.6-1.9 1-3 3.2.1z"
          fill="#1d9bf0"
        />
        <Path d="M7.5 12.3l3 3 6-6.3" stroke="#ffffff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
