import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { fonts, motion, useColors } from '@/theme';

/**
 * Açılış katmanı: yazı tipleri yüklenince yerel açılış ekranının (kırmızı zemin + logo) üstünde
 * keskee logosu kısa bir ölçek + solma ile belirir, sonra katman kaybolur.
 */
export function LaunchOverlay() {
  const c = useColors();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const logo = useSharedValue(0.86);
  const logoOpacity = useSharedValue(0);
  const layer = useSharedValue(1);

  useEffect(() => {
    const finish = () => setDone(true);
    if (reduced) {
      logoOpacity.set(1);
      layer.set(withDelay(300, withTiming(0, { duration: motion.duration.base }, (ok) => {
        if (ok) scheduleOnRN(finish);
      })));
      return;
    }
    logoOpacity.set(withTiming(1, { duration: motion.duration.base }));
    logo.set(withSequence(withTiming(1.04, { duration: motion.duration.slow, easing: Easing.out(Easing.cubic) }), withTiming(1, { duration: motion.duration.fast })));
    layer.set(
      withDelay(
        motion.duration.slow + motion.duration.base + 150,
        withTiming(0, { duration: motion.duration.slow, easing: Easing.in(Easing.quad) }, (ok) => {
          if (ok) scheduleOnRN(finish);
        }),
      ),
    );
  }, [reduced, logo, logoOpacity, layer]);

  const layerStyle = useAnimatedStyle(() => ({ opacity: layer.get() }));
  const logoStyle = useAnimatedStyle(() => ({ opacity: logoOpacity.get(), transform: [{ scale: logo.get() + (1 - layer.get()) * 0.12 }] }));

  // Web'de (statik çıktı) katman gösterilmez.
  if (done || Platform.OS === 'web') return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }, layerStyle]}>
      <Animated.View style={logoStyle}>
        <View style={{ flexDirection: 'row' }}>
          <Animated.Text style={{ fontFamily: fonts['800'], fontSize: 52, letterSpacing: -1.5, color: c.onBrand }}>kes</Animated.Text>
          <Animated.Text style={{ fontFamily: fonts['800'], fontSize: 52, letterSpacing: -1.5, color: c.onBrand, opacity: 0.72 }}>kee</Animated.Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
