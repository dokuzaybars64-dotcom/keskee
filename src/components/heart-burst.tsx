import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { motion, useColors } from '@/theme';
import { Icon } from './icon';

const PARTICLES = 8;

/**
 * Favori kalbi: eklenince kalp büyüyüp yerine oturur ve çevresine küçük parçacıklar saçılır (Reanimated).
 * Çıkarılınca yalnızca kısa bir küçülme.
 */
export function HeartBurst({ active, size = 22, color = '#ffffff' }: { active: boolean; size?: number; color?: string }) {
  const c = useColors();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const burst = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    if (active) {
      scale.set(withSequence(withTiming(0.6, { duration: 90 }), withSpring(1, { damping: 7, stiffness: 260, mass: 0.6 })));
      burst.set(0);
      burst.set(withTiming(1, { duration: motion.duration.slow + 150, easing: Easing.out(Easing.cubic) }));
    } else {
      scale.set(withSequence(withTiming(0.8, { duration: motion.duration.fast }), withSpring(1, motion.spring.press)));
    }
  }, [active, reduced, scale, burst]);

  const heart = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: PARTICLES }, (_, i) => (
        <Particle key={i} index={i} burst={burst} radius={size * 1.05} color={i % 2 ? c.gold : c.brand} />
      ))}
      <Animated.View style={heart}>
        <Icon ios={active ? 'heart.fill' : 'heart'} md="favorite" size={size} color={active ? c.brand : color} />
      </Animated.View>
    </View>
  );
}

function Particle({ index, burst, radius, color }: { index: number; burst: SharedValue<number>; radius: number; color: string }) {
  const angle = (index / PARTICLES) * Math.PI * 2;
  const style = useAnimatedStyle(() => {
    const t = burst.get();
    const d = radius * (0.4 + t * 0.9);
    return {
      opacity: t === 0 || t === 1 ? 0 : 1 - t,
      transform: [{ translateX: Math.cos(angle) * d }, { translateY: Math.sin(angle) * d }, { scale: 1 - t * 0.5 }],
    };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: color }, style]} />;
}
