import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { CampaignCard } from '@/components/cards';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { categories, districts, getDistrictBySlug, listCampaigns } from '@/data';
import { space } from '@/theme';

export default function Campaigns() {
  const { ilce, kategori } = useLocalSearchParams<{ ilce?: string; kategori?: string }>();
  const [query, setQuery] = useState('');
  const district = ilce ? getDistrictBySlug(ilce) : undefined;
  const items = listCampaigns({ districtId: district?.id, categoryId: kategori, query });

  return (
    <Screen>
      <TextField label="Ara" placeholder="Kampanya veya işletme adı" value={query} onChangeText={setQuery} />
      <View style={{ gap: space[2] }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
          <Chip label="Tüm ilçeler" selected={!district} onPress={() => router.setParams({ ilce: undefined })} />
          {districts.map((d) => (
            <Chip key={d.id} label={d.name} selected={district?.id === d.id} onPress={() => router.setParams({ ilce: d.slug })} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
          <Chip label="Her şey" selected={!kategori} onPress={() => router.setParams({ kategori: undefined })} />
          {categories.map((k) => (
            <Chip key={k.id} label={k.name} selected={kategori === k.id} onPress={() => router.setParams({ kategori: k.id })} />
          ))}
        </ScrollView>
      </View>
      <View style={{ gap: space[3] }}>
        <Text variant="bodySm" color="inkMuted">
          {items.length} kampanya, bitiş tarihine göre
        </Text>
        {items.map((k) => (
          <CampaignCard key={k.id} campaign={k} featured={k.featured} />
        ))}
        {items.length === 0 ? <Text color="inkMuted">Bu seçimde kampanya bulunamadı.</Text> : null}
      </View>
    </Screen>
  );
}
