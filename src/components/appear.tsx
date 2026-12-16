import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { motion } from '@/theme';

/**
 * Liste öğesi sarmalayıcı: ilk öğeler sırayla aşağıdan belirir (index başına 40 ms, ilk 8 öğe),
 * filtre değişince yerleşim yumuşak kayar (LinearTransition).
 */
export function Appear({ index, children, style }: { index: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const entering = index < motion.staggerMax ? FadeInDown.delay(index * motion.staggerMs).duration(motion.duration.slow).springify().damping(motion.spring.gentle.damping) : undefined;
  return (
    <Animated.View entering={entering} layout={LinearTransition.duration(motion.duration.base)} style={style}>
      {children}
    </Animated.View>
  );
}
