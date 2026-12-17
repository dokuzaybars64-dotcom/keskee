import { Stack } from 'expo-router';

import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useTabStackOptions } from '@/lib/stack-options';

export default function KeeParaLayout() {
  const options = useTabStackOptions();
  const { ayarlar } = useAyarlar();
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="index" options={{ title: ayarlar.coin.ad }} />
      <Stack.Screen name="gonder" options={{ title: 'Gönder', headerLargeTitleEnabled: false }} />
    </Stack>
  );
}
