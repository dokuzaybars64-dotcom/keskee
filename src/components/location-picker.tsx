import { ScrollView, View } from 'react-native';

import { districts } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { space } from '@/theme';
import { Chip } from './chip';
import { Text } from './text';

/** İl ve ilçe seçimi. Şimdilik yalnızca Amasya ili var; ilçe seçilmezse tüm il gösterilir. */
export function LocationPicker({ districtId, onChange, error }: { districtId?: string; onChange: (id: string) => void; error?: string }) {
  const acik = useBolgeAcik();
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="label">İl</Text>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Amasya" selected />
        </View>
      </View>
      <View style={{ gap: space[2] }}>
        <Text variant="label">İlçe</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
          {districts.map((d) => (
            <Chip key={d.id} label={acik(d.id) ? d.name : `${d.name} · yakında`} selected={districtId === d.id} onPress={() => onChange(d.id)} />
          ))}
        </ScrollView>
        {error ? (
          <Text variant="caption" color="danger">
            {error}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
