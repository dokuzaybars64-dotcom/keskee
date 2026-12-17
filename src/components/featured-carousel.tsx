import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import type { CampaignWithBusiness } from '@/data';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme';
import { FeaturedCard } from './cards';

const GAP = space[4];

/**
 * Öne çıkan kampanyalar: kartlar ekranın yaklaşık dörtte üçü kadar, bir sonraki kartın kenarı
 * görünür (kaydırılabildiği belli olsun diye sayfa noktası yok). Yerine oturan yatay kaydırma.
 */
export function FeaturedCarousel({ items }: { items: CampaignWithBusiness[] }) {
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const cardW = items.length > 1 ? Math.round(width * 0.8) : width;
  const interval = cardW + GAP;

  return (
    <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {width > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={interval}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          onMomentumScrollEnd={(e) => {
            const p = Math.round(e.nativeEvent.contentOffset.x / interval);
            if (p !== page) {
              setPage(p);
              haptics.selection();
            }
          }}
          style={{ marginHorizontal: -space[4] }}
          contentContainerStyle={{ gap: GAP, paddingHorizontal: space[4] }}>
          {items.map((k) => (
            <FeaturedCard key={k.id} campaign={k} width={cardW} />
          ))}
        </ScrollView>
      ) : (
        <View style={{ height: 1 }} />
      )}
    </View>
  );
}
