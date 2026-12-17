import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Text } from '@/components/text';
import { categories, districts } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { haptics } from '@/lib/haptics';
import { sortOptions } from '@/lib/sort';
import { space, useColors } from '@/theme';

/** Kampanyalar için alttan açılan filtre paneli (iOS/Android form sheet). Seçimler URL parametresi olarak döner. */
export default function FilterSheet() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const acik = useBolgeAcik();
  const p = useLocalSearchParams<{ ilce?: string; kategori?: string; sirala?: string }>();
  const [ilce, setIlce] = useState(p.ilce);
  const [kategori, setKategori] = useState(p.kategori);
  const [sirala, setSirala] = useState(p.sirala ?? 'bitis');

  const apply = () => {
    haptics.success();
    router.dismissTo({ pathname: '/kampanyalar', params: { ilce, kategori, sirala: sirala === 'bitis' ? undefined : sirala } });
  };
  const reset = () => {
    haptics.selection();
    setIlce(undefined);
    setKategori(undefined);
    setSirala('bitis');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <ScrollView contentContainerStyle={{ padding: space[5], paddingTop: space[6], gap: space[6] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="title2">Filtrele</Text>
          <Button title="Temizle" variant="text" size="sm" onPress={reset} />
        </View>
        <Group title="İlçe">
          <Chip label="Tüm ilçeler" selected={!ilce} onPress={() => setIlce(undefined)} />
          {districts.map((d) => (
            <Chip key={d.id} label={acik(d.id) ? d.name : `${d.name} · yakında`} selected={ilce === d.slug} onPress={() => setIlce(d.slug)} />
          ))}
        </Group>
        <Group title="Kategori">
          <Chip label="Her şey" selected={!kategori} onPress={() => setKategori(undefined)} />
          {categories.map((k) => (
            <Chip key={k.id} label={k.name} selected={kategori === k.id} onPress={() => setKategori(k.id)} />
          ))}
        </Group>
        <Group title="Sıralama">
          {sortOptions.map((s) => (
            <Chip key={s.id} label={s.name} selected={sirala === s.id} onPress={() => setSirala(s.id)} />
          ))}
        </Group>
      </ScrollView>
      <View style={{ padding: space[4], paddingBottom: Math.max(insets.bottom, space[4]), borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.surface }}>
        <Button title="Sonuçları göster" size="lg" onPress={apply} />
      </View>
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space[3] }}>
      <Text variant="overline" color="inkMuted">
        {title.toLocaleUpperCase('tr')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>{children}</View>
    </View>
  );
}
