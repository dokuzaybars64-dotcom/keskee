import type { ComponentRef, Ref } from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { motion } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** Basılıyken ölçek (varsayılan tema: 0.97). */
  scaleTo?: number;
  /** Basınca dokunsal geri bildirim: 'light' buton, 'selection' seçim; false kapalı. */
  haptic?: 'light' | 'selection' | false;
  ref?: Ref<ComponentRef<typeof Pressable>>;
};

/** Basınca hafifçe küçülen, bırakınca yayla geri dönen Pressable (Reanimated). */
export function PressableScale({ style, scaleTo = motion.pressScale, haptic = false, onPressIn, onPressOut, onPress, disabled, ref, ...rest }: PressableScaleProps) {
  const scale = useSharedValue(1);
  const reduced = useReducedMotion();
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const pressIn = (e: GestureResponderEvent) => {
    if (!reduced) scale.set(withSpring(scaleTo, motion.spring.press));
    onPressIn?.(e);
  };
  const pressOut = (e: GestureResponderEvent) => {
    scale.set(withSpring(1, motion.spring.press));
    onPressOut?.(e);
  };
  const press = (e: GestureResponderEvent) => {
    if (haptic === 'light') haptics.light();
    else if (haptic === 'selection') haptics.selection();
    onPress?.(e);
  };

  return (
    <AnimatedPressable
      ref={ref}
      {...rest}
      disabled={disabled}
      onPressIn={pressIn}
      onPressOut={pressOut}
      onPress={press}
      style={[style, animated]}
    />
  );
}
