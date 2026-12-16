import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { Linking, ScrollView, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { EndsBadge } from '@/components/cards';
import { PhotoBox } from '@/components/photo-box';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { businessesForStaticParams, campaignsOfBusiness, formatDate, getBusiness, getCategory, getDistrict } from '@/data';
import { useAuth } from '@/lib/auth';
import { radius, shadow, space, useColors } from '@/theme';

/** Web çıktısında her işletme için ayrı sayfa üretilir. */
export function generateStaticParams() {
  return businessesForStaticParams().map((slug) => ({ slug }));
}

export default function BusinessDetail() {
  const c = useColors();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { user, favorites, toggleFavorite } = useAuth();
  const b = getBusiness(slug);

  if (!b || b.status !== 'onayli') {
    return (
      <Screen>
        <Text variant="title2">İşletme bulunamadı</Text>
        <Button title="Ana sayfaya dön" onPress={() => router.replace('/' as Href)} />
      </Screen>
    );
  }

  const live = campaignsOfBusiness(b.id);
  const district = getDistrict(b.districtId)?.name;
  const isFav = favorites.includes(b.id);

  const onFavorite = () => {
    if (!user) return router.push('/giris');
    toggleFavorite(b.id);
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name} ${b.address} Amasya`)}`;

  return (
    <>
      <Stack.Screen options={{ title: b.name }} />
      <Screen contentStyle={{ paddingTop: 0, paddingHorizontal: 0 }}>
        <View>
          <PhotoBox tone={b.photoTones[0]} photo={b.photo} ratio={16 / 9} label="KAPAK FOTOĞRAFI" />
          {b.photo ? null : (
            <ScrollView horizontal contentContainerStyle={{ gap: space[2], padding: space[4], paddingBottom: 0 }} showsHorizontalScrollIndicator={false}>
              {b.photoTones.map((t, i) => (
                <View key={i} style={{ width: 88, borderRadius: radius.md, overflow: 'hidden' }}>
                  <PhotoBox tone={t} ratio={1} />
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={{ paddingHorizontal: space[4], gap: space[6] }}>
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Badge label={getCategory(b.categoryId)?.name ?? ''} tone="neutral" />
              {b.premium ? <Badge label="Premium" tone="gold" /> : null}
            </View>
            <Text variant="title1">{b.name}</Text>
            <Text color="inkMuted">{b.description}</Text>
            <View style={{ flexDirection: 'row', gap: space[2], marginTop: space[2] }}>
              <Button title={isFav ? 'Favorilerde' : 'Favorilere ekle'} variant={isFav ? 'secondary' : 'primary'} onPress={onFavorite} style={{ flex: 1 }} />
              <Button title="Haritada aç" variant="outline" onPress={() => Linking.openURL(mapUrl)} style={{ flex: 1 }} />
            </View>
          </View>

          <Section title={`Kampanyalar (${live.length})`}>
            {live.length === 0 ? <Text color="inkMuted">Şu an yayında kampanya yok.</Text> : null}
            {live.map((k) => (
              <View key={k.id} style={[{ backgroundColor: k.featured ? c.goldSoft : c.brandWash, borderRadius: radius.lg, padding: space[4], gap: space[2] }, shadow.card]}>
                <View style={{ flexDirection: 'row', gap: space[1] }}>
                  {k.featured ? <Badge label="Öne çıkan" tone="gold" /> : null}
                  <EndsBadge campaign={k} />
                </View>
                <Text variant="title3">{k.title}</Text>
                <Text>{k.description}</Text>
                {k.validDays ? <Text variant="bodySm" color="inkMuted">Geçerli günler: {k.validDays}</Text> : null}
                {k.conditions ? <Text variant="bodySm" color="inkMuted">Koşul: {k.conditions}</Text> : null}
                <Text variant="caption" color="inkMuted">
                  {formatDate(k.startsAt)} - {formatDate(k.endsAt)}
                </Text>
              </View>
            ))}
          </Section>

          <Section title="Bilgiler">
            <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, padding: space[4], gap: space[3] }}>
              <Info label="Adres" value={b.address ? `${b.address}, ${district}` : `${district}, Amasya`} />
              {b.phone ? <Info label="Telefon" value={b.phone} onPress={() => Linking.openURL(`tel:${b.phone.replace(/\s/g, '')}`)} /> : null}
              {b.hours ? <Info label="Çalışma saatleri" value={b.hours} /> : null}
            </View>
          </Section>
        </View>
      </Screen>
    </>
  );
}

function Info({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  return (
    <View style={{ gap: 2 }}>
      <Text variant="caption" color="inkMuted">
        {label}
      </Text>
      <Text onPress={onPress} color={onPress ? 'brandText' : 'ink'}>
        {value}
      </Text>
    </View>
  );
}
