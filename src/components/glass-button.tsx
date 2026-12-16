import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { PressableScale } from './pressable-scale';

const glass = (() => {
  try {
    return isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
})();

/** Fotoğraf üstünde yüzen yuvarlak düğme: iOS 26'da Liquid Glass, diğerlerinde yarı saydam koyu daire. */
export function GlassButton({ label, onPress, children, size = 44 }: { label: string; onPress: () => void; children: ReactNode; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' } as const;
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} scaleTo={0.9}>
      {glass ? (
        <GlassView glassEffectStyle="regular" colorScheme="dark" isInteractive style={shape}>
          {children}
        </GlassView>
      ) : (
        <View style={[shape, { backgroundColor: 'rgba(0,0,0,0.42)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' }]}>{children}</View>
      )}
    </PressableScale>
  );
}
