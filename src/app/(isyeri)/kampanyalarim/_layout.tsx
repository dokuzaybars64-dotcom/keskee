import { Stack } from 'expo-router';

import { useTabStackOptions } from '@/lib/stack-options';

export default function Layout() {
  const options = useTabStackOptions();
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="index" options={{ title: 'Kampanyalarım' }} />
    </Stack>
  );
}