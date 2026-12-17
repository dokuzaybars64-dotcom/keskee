import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Appear } from '@/components/appear';
import { CampaignCard } from '@/components/cards';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { getCategory, getDistrictBySlug, listCampaigns } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { sortCampaigns, sortOptions } from '@/lib/sort';
import { MAX_WIDTH, radius, space, typography, useColors } from '@/theme';

export default function Campaigns() {
  const c = useColors();
  const { ilce, kategori, sirala } = useLocalSearchParams<{ ilce?: string; kategori?: string; sirala?: string }>();
  const [query, setQuery] = useState('');
  const acik = useBolgeAcik();
  const district = ilce ? getDistrictBySlug(ilce) : undefined;
  const items = sortCampaigns(listCampaigns({ districtId: district?.id, categoryId: kategori, query, acik }), sirala);
  const activeCount = (district ? 1 : 0) + (kategori ? 1 : 0) + (sirala && sirala !== 'bitis' ? 1 : 0);
  const sortName = sortOptions.find((s) => s.id === (sirala ?? 'bitis'))?.name ?? '';
  const summary = [district?.name ?? 'Tüm ilçeler', kategori ? getCategory(kategori)?.name : null].filter(Boolean).join(' · ');

  const openFilter = () => router.push({ pathname: '/filtre', params: { ilce, kategori, sirala } });

  const header = (
    <View style={{ gap: space[4], paddingBottom: space[4] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 44, paddingHorizontal: space[3], borderRadius: radius.md, backgroundColor: c.surfaceSunken, gap: space[2] }}>
        <Icon ios="magnifyingglass" md="search" size={18} color={c.inkMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Kampanya veya işletme adı"
          placeholderTextColor={c.inkMuted}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Ara"
          style={[typography.body, { flex: 1, color: c.ink, height: '100%' }]}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="label" numberOfLines={1}>
            {summary}
          </Text>
          <Text variant="caption" color="inkMuted">
            {items.length} kampanya · {sortName}
          </Text>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={activeCount ? `Filtrele, ${activeCount} filtre açık` : 'Filtrele'}
          haptic="light"
          onPress={openFilter}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], height: 36, paddingHorizontal: space[3], borderRadius: radius.sm, backgroundColor: activeCount ? c.ink : 'transparent', borderWidth: 1, borderColor: activeCount ? c.ink : c.line }}>
          <Icon ios="line.3.horizontal.decrease" md="tune" size={16} color={activeCount ? c.surface : c.ink} />
          <Text variant="label" style={{ color: activeCount ? c.surface : c.ink }}>
            Filtrele
          </Text>
          {activeCount ? (
            <View style={{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: c.gold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
              <Text variant="caption" style={{ color: c.onGold, fontSize: 11, lineHeight: 14 }}>
                {activeCount}
              </Text>
            </View>
          ) : null}
        </PressableScale>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <FlashList
        data={items}
        keyExtractor={(k) => k.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space[4], paddingBottom: space[10] }}
        style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: space[4] }} />}
        ListEmptyComponent={
          <EmptyState
            icon={{ ios: 'tag', md: 'sell' }}
            title="Kampanya bulunamadı"
            description={query.trim() ? `“${query.trim()}” için bu seçimde kampanya yok.` : 'Bu seçimde yayında kampanya yok. Filtreleri değiştirmeyi dene.'}
            action={activeCount ? { title: 'Filtreleri temizle', onPress: () => router.setParams({ ilce: undefined, kategori: undefined, sirala: undefined }) } : undefined}
          />
        }
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <CampaignCard campaign={item} featured={item.featured} />
          </Appear>
        )}
      />
    </View>
  );
}
