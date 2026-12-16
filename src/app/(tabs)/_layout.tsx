import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';

import { homeOf, useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { fonts, useColors } from '@/theme';

/** Alt menü: platformun kendi sekme çubuğu (iOS UITabBar / Liquid Glass, Android Material). */
export default function TabsLayout() {
  const c = useColors();
  const { user } = useAuth();
  // Müşteri modu. İş yeri ve yönetici hesapları kendi modlarında açılır.
  if (user && user.role !== 'musteri') return <Redirect href={homeOf(user.role)} />;
  return (
    <NativeTabs
      tintColor={c.brand}
      iconColor={{ default: c.inkMuted, selected: c.brand }}
      labelStyle={{ default: { fontFamily: fonts['600'], fontSize: 11, color: c.inkMuted }, selected: { fontFamily: fonts['700'], fontSize: 11, color: c.brand } }}
      indicatorColor={c.brandSoft}
      rippleColor={c.brandWash}
      disableTransparentOnScrollEdge
      screenListeners={{ tabPress: () => haptics.selection() }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Ana sayfa</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="kampanyalar">
        <NativeTabs.Trigger.Label>Kampanyalar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'tag', selected: 'tag.fill' }} md="sell" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="favoriler">
        <NativeTabs.Trigger.Label>Favoriler</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'heart', selected: 'heart.fill' }} md="favorite" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
