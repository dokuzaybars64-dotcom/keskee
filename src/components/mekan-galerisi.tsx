import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MekanFotosu } from '@/ekosistem/fotograflar';
import { radius, space, useColors } from '@/theme';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

/** İşletmenin onaylı fotoğrafları: yatay şerit; dokununca tam ekran, kaydırarak gezilir. */
export function MekanGalerisi({ fotolar, ad }: { fotolar: MekanFotosu[]; ad: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [acik, setAcik] = useState<number | null>(null);
  if (fotolar.length === 0) return null;

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space[4] }} contentContainerStyle={{ gap: space[2], paddingHorizontal: space[4] }}>
        {fotolar.map((f, i) => (
          <PressableScale key={f.id} accessibilityRole="imagebutton" accessibilityLabel={`${ad}, fotoğraf ${i + 1}`} onPress={() => setAcik(i)}>
            <Image source={{ uri: f.uri }} contentFit="cover" style={{ width: 132, height: 168, borderRadius: radius.md, backgroundColor: c.surfaceSunken }} />
          </PressableScale>
        ))}
      </ScrollView>

      <Modal visible={acik !== null} animationType="fade" onRequestClose={() => setAcik(null)} presentationStyle="fullScreen">
        <View style={{ flex: 1, backgroundColor: '#0d0a0b' }}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentOffset={{ x: (acik ?? 0) * width, y: 0 }}>
            {fotolar.map((f) => (
              <Image key={f.id} source={{ uri: f.uri }} contentFit="contain" style={{ width, height }} />
            ))}
          </ScrollView>
          <View style={{ position: 'absolute', top: insets.top + space[2], left: space[4], right: space[4], flexDirection: 'row', alignItems: 'center' }}>
            <Text variant="label" style={{ color: '#fff', flex: 1 }}>
              {ad}
            </Text>
            <PressableScale accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={10} onPress={() => setAcik(null)} style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon ios="xmark" md="close" size={18} color="#fff" />
            </PressableScale>
          </View>
        </View>
      </Modal>
    </>
  );
}
