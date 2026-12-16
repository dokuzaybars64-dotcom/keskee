import { useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { radius, space, useColors } from '@/theme';

/** Yükleme iskeleti: yumuşak nabız (shimmer) ile yanıp sönen gri kutu. */
export function Skeleton({ width = '100%', height = 16, rounded = radius.sm, style }: { width?: DimensionValue; height?: DimensionValue; rounded?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const reduced = useReducedMotion();
  const o = useSharedValue(0.55);
  useEffect(() => {
    if (!reduced) o.set(withRepeat(withTiming(1, { duration: 750, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [o, reduced]);
  const animated = useAnimatedStyle(() => ({ opacity: o.get() }));
  return <Animated.View style={[{ width, height, borderRadius: rounded, backgroundColor: c.fillDisabled }, animated, style]} />;
}

/** VenueCard ile aynı ölçülerde iskelet (4:5). */
export function VenueCardSkeleton() {
  const c = useColors();
  return (
    <View style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surfaceSunken }}>
      <Skeleton height={undefined} rounded={0} style={{ aspectRatio: 4 / 5 }} />
      <View style={{ position: 'absolute', left: space[3], right: space[3], bottom: space[3], gap: space[2] }}>
        <Skeleton width="80%" height={16} style={{ backgroundColor: c.line }} />
        <Skeleton width="55%" height={12} style={{ backgroundColor: c.line }} />
      </View>
    </View>
  );
}

/** Kupon görünümlü kampanya kartı iskeleti. */
export function CampaignCardSkeleton() {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', height: 112, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.line }}>
      <Skeleton width={104} height="100%" rounded={0} />
      <View style={{ flex: 1, padding: space[4], gap: space[2], justifyContent: 'center' }}>
        <Skeleton width={70} height={18} />
        <Skeleton width="90%" height={16} />
        <Skeleton width="60%" height={12} />
      </View>
    </View>
  );
}
