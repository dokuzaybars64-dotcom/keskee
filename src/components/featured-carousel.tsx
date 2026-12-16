import { useState } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import type { CampaignWithBusiness } from '@/data';
import { haptics } from '@/lib/haptics';
import { space, useColors } from '@/theme';
import { FeaturedCard } from './cards';

const GAP = space[3];

/** Öne çıkan kampanyalar vitrini: tam genişlik kartlar, yerine oturan yatay kaydırma, altında sayfa noktaları. */
export function FeaturedCarousel({ items }: { items: CampaignWithBusiness[] }) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const page = useSharedValue(0);
  const interval = width + GAP;

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      x.set(e.contentOffset.x);
    },
  });

  return (
    <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))} style={{ gap: space[3] }}>
      {width > 0 ? (
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={interval}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={(e) => {
            const p = Math.round(e.nativeEvent.contentOffset.x / interval);
            if (p !== page.get()) {
              page.set(p);
              haptics.selection();
            }
          }}
          style={{ overflow: 'visible' }}
          contentContainerStyle={{ gap: GAP, paddingBottom: space[2] }}>
          {items.map((k) => (
            <FeaturedCard key={k.id} campaign={k} width={width} />
          ))}
        </Animated.ScrollView>
      ) : (
        <View style={{ height: 1 }} />
      )}
      {items.length > 1 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {items.map((k, i) => (
            <Dot key={k.id} index={i} x={x} interval={interval} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Dot({ index, x, interval }: { index: number; x: SharedValue<number>; interval: number }) {
  const c = useColors();
  const style = useAnimatedStyle(() => {
    const p = interval > 0 ? x.get() / interval : 0;
    const t = Math.max(0, 1 - Math.abs(p - index));
    return {
      width: interpolate(t, [0, 1], [6, 20]),
      backgroundColor: interpolateColor(t, [0, 1], [c.line, c.brand]),
    };
  });
  return <Animated.View style={[{ height: 6, borderRadius: 3 }, style]} />;
}
