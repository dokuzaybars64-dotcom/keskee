import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { HesapDurumu, KampanyaSatiri, useKampanyalarim } from '@/components/isyeri/ortak';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { space } from '@/theme';

/** İş yerinin tüm kampanyaları ve yeni kampanya düğmesi. */
export default function Kampanyalarim() {
  const { durum } = useIsletmeHesabi();
  const all = useKampanyalarim();
  return (
    <Screen>
      <HesapDurumu />
      <Button
        title={durum === 'onayli' ? 'Yeni kampanya oluştur' : 'Taslak kampanya hazırla'}
        icon={{ ios: 'plus', md: 'add' }}
        onPress={() => router.push('/isyeri/kampanya-yeni')}
      />
      {all.length === 0 ? (
        <Text color="inkMuted">Henüz kampanyanız yok.</Text>
      ) : (
        <View style={{ gap: space[3] }}>
          {all.map((k) => (
            <KampanyaSatiri key={k.id} k={k} />
          ))}
        </View>
      )}
    </Screen>
  );
}