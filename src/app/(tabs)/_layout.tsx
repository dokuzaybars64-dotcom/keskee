import { router } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { Text } from '@/components/text';
import { useAuth } from '@/lib/auth';
import { fonts, useColors } from '@/theme';

/** Alt menü simgesi: iOS'ta SF Symbol, Android'de Material simgesi; ikisi de yoksa emoji. */
function TabIcon({ name, emoji, color }: { name: SymbolViewProps['name']; emoji: string; color: ColorValue }) {
  return <SymbolView name={name} tintColor={color} size={24} fallback={<Text style={{ color, fontSize: 20 }}>{emoji}</Text>} />;
}

export default function TabsLayout() {
  const c = useColors();
  const { user } = useAuth();
  const businessHref = user?.role === 'isyeri' ? '/isyeri/panel' : '/isyeri/giris';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.brand,
        tabBarInactiveTintColor: c.inkMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line },
        tabBarLabelStyle: { fontFamily: fonts['600'], fontSize: 11 },
        headerStyle: { backgroundColor: c.surface },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: fonts['700'], color: c.ink },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ana sayfa',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabIcon name={{ ios: 'house', android: 'home' }} emoji="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="kampanyalar"
        options={{
          title: 'Kampanyalar',
          tabBarIcon: ({ color }) => <TabIcon name={{ ios: 'tag', android: 'sell' }} emoji="🏷️" color={color} />,
        }}
      />
      <Tabs.Screen
        name="favoriler"
        options={{
          title: 'Favoriler',
          tabBarIcon: ({ color }) => <TabIcon name={{ ios: 'heart', android: 'favorite' }} emoji="♡" color={color} />,
        }}
      />
      <Tabs.Screen
        name="isyerim"
        options={{
          title: 'İş yeri',
          tabBarIcon: ({ color }) => <TabIcon name={{ ios: 'storefront', android: 'storefront' }} emoji="🏪" color={color} />,
        }}
        listeners={{
          // Sekme kendi sayfasını açmaz: iş yeri girişini ya da paneli üstte açar (geri ile dönülür).
          tabPress: (e) => {
            e.preventDefault();
            router.push(businessHref);
          },
        }}
      />
    </Tabs>
  );
}
