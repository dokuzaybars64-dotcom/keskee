import { Stack } from 'expo-router';

import { useTabStackOptions } from '@/lib/stack-options';

export default function FavorilerLayout() {
  const options = useTabStackOptions();
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="index" options={{ title: 'Favoriler' }} />
    </Stack>
  );
}
