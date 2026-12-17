import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Appear } from '@/components/appear';
import { VenueCard } from '@/components/cards';
import { EmptyState } from '@/components/empty-state';
import { campaignsOfBusiness, getBusiness } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { MAX_WIDTH, space, useColors } from '@/theme';

/** Müşterinin favori mekanları (iki sütun). Giriş yoksa ya da favori yoksa boş durum. */
export default function Favorites() {
  const c = useColors();
  const { user, favorites } = useAuth();
  const acik = useBolgeAcik();
  const favs = user ? favorites.map((id) => getBusiness(id)).filter((b) => !!b) : [];

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <FlashList
        data={favs}
        numColumns={2}
        keyExtractor={(b) => b.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space[4] - space[3] / 2, paddingBottom: space[10] }}
        style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}
        ListEmptyComponent={
          !user ? (
            <EmptyState
              icon={{ ios: 'heart', md: 'favorite' }}
              title="Favorilerin burada"
              description="Beğendiğin mekanları kaydetmek ve kampanyalarını kaçırmamak için giriş yap."
              action={{ title: 'Giriş yap', onPress: () => router.push('/giris') }}
            />
          ) : (
            <EmptyState
              icon={{ ios: 'heart', md: 'favorite' }}
              title="Henüz favorin yok"
              description="Bir işletmenin sayfasındaki kalbe dokun ya da karta uzun bas; favorilerin burada görünür."
              action={{ title: 'Mekanlara göz at', onPress: () => router.navigate('/') }}
            />
          )
        }
        renderItem={({ item, index }) => (
          <Appear index={index} style={{ padding: space[3] / 2 }}>
            <VenueCard business={item} liveCount={acik(item.districtId) ? campaignsOfBusiness(item.id).length : 0} />
          </Appear>
        )}
      />
    </View>
  );
}
