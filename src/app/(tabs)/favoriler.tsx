import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { VenueCard } from '@/components/cards';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { campaignsOfBusiness, getBusiness } from '@/data';
import { useAuth } from '@/lib/auth';
import { space } from '@/theme';

/** Müşterinin favori mekanları. Giriş yoksa kısa açıklama ve giriş butonu. */
export default function Favorites() {
  const { user, favorites } = useAuth();

  if (!user) {
    return (
      <Screen>
        <View style={{ gap: space[2] }}>
          <Text variant="title2">Favorilerin burada</Text>
          <Text color="inkMuted">Beğendiğin mekanları kaydetmek ve kampanyalarını kaçırmamak için giriş yap.</Text>
        </View>
        <Button title="Giriş yap" size="lg" onPress={() => router.push('/giris')} />
      </Screen>
    );
  }

  const favs = favorites.map((id) => getBusiness(id)).filter((b) => !!b);

  return (
    <Screen>
      {favs.length === 0 ? (
        <Text color="inkMuted">Henüz favorin yok. Bir işletmenin sayfasında “Favorilere ekle” düğmesine dokun.</Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
          {favs.map((b) => (
            <View key={b.id} style={{ flexBasis: '45%', flexGrow: 1, maxWidth: '49%' }}>
              <VenueCard business={b} liveCount={campaignsOfBusiness(b.id).length} />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}
