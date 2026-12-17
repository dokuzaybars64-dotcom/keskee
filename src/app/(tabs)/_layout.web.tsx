import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';

import { Icon } from '@/components/icon';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { homeOf, useAuth } from '@/lib/auth';
import { fonts, useColors } from '@/theme';

/**
 * Web için alt menü. NativeTabs'in web karşılığı üstte yüzen bir çubuk çiziyor ve ana sayfa
 * başlığının üstüne biniyordu; web'de klasik alt sekme çubuğu kullanılır (iOS/Android: _layout.tsx).
 */
export default function TabsLayoutWeb() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar } = useAyarlar();
  if (user && user.role !== 'musteri') return <Redirect href={homeOf(user.role)} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.brand,
        tabBarInactiveTintColor: c.inkMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
        tabBarLabelStyle: { fontFamily: fonts['600'], fontSize: 11 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Ana sayfa', tabBarIcon: ({ color }) => <Icon ios="house" md="home" color={color} size={24} /> }} />
      <Tabs.Screen name="cark" options={{ title: 'Çark', tabBarIcon: ({ color }) => <Icon ios="gift" md="redeem" color={color} size={24} /> }} />
      <Tabs.Screen name="favoriler" options={{ title: 'Favoriler', tabBarIcon: ({ color }) => <Icon ios="heart" md="favorite" color={color} size={24} /> }} />
      <Tabs.Screen name="keepara" options={{ title: ayarlar.coin.ad, tabBarIcon: ({ color }) => <Icon ios="star.circle" md="stars" color={color} size={24} /> }} />
    </Tabs>
  );
}
