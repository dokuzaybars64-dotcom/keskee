import { Redirect, router, type Href } from 'expo-router';
import { View } from 'react-native';

import { BildirimTercihleri } from '@/components/bildirim-tercihleri';
import { Button } from '@/components/button';
import { VenueCard } from '@/components/cards';
import { HesapEkosistemi } from '@/components/ekosistem/hesap-ekosistemi';
import { LocationPicker } from '@/components/location-picker';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { campaignsOfBusiness, getBusiness } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { homeOf, useAuth } from '@/lib/auth';
import { space } from '@/theme';

export default function Account() {
  const { user, favorites, signOut, setDistrict } = useAuth();
  const acik = useBolgeAcik();
  if (!user) return <Redirect href="/giris" />;
  if (user.role !== 'musteri') return <Redirect href={homeOf(user.role)} />;

  const favs = favorites.map((id) => getBusiness(id)).filter((b) => !!b);

  return (
    <Screen>
      <View style={{ gap: space[1] }}>
        <Text variant="title1">Merhaba, {user.name}</Text>
        <Text color="inkMuted">{user.email}</Text>
      </View>
      <HesapEkosistemi />
      <Section title="Konumum">
        <Text variant="bodySm" color="inkMuted">
          Ana sayfada bu ilçenin kampanyaları gösterilir.
        </Text>
        <LocationPicker districtId={user.districtId} onChange={setDistrict} />
        {user.districtId ? <Button title="Tüm ilçeleri göster" variant="text" size="sm" onPress={() => setDistrict(undefined)} /> : null}
      </Section>
      <Section title="Bildirimler">
        <BildirimTercihleri />
      </Section>
      <Section title="Favorilerim">
        {favs.length === 0 ? (
          <Text color="inkMuted">Henüz favorin yok. Bir işletmenin sayfasında “Favorilere ekle” düğmesine dokun.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
            {favs.map((b) => (
              <View key={b.id} style={{ flexBasis: '45%', flexGrow: 1, maxWidth: '49%' }}>
                <VenueCard business={b} liveCount={acik(b.districtId) ? campaignsOfBusiness(b.id).length : 0} />
              </View>
            ))}
          </View>
        )}
      </Section>
      <Button title="Kampanyalara göz at" onPress={() => router.replace('/' as Href)} />
      <Button
        title="Çıkış yap"
        variant="outline"
        onPress={() => {
          signOut();
          router.replace('/' as Href);
        }}
      />
    </Screen>
  );
}
