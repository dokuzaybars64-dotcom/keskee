import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';

import { homeOf, useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { fonts, useColors } from '@/theme';

/** Üye iş yeri modu: kendi alt menüsüyle açılır (Panel, Kampanyalarım, İşletmem). */
export default function IsyeriLayout() {
  const c = useColors();
  const { user } = useAuth();
  if (!user || user.role !== 'isyeri') return <Redirect href={homeOf(user?.role)} />;
  return (
    <NativeTabs
      tintColor={c.brand}
      iconColor={{ default: c.inkMuted, selected: c.brand }}
      labelStyle={{ default: { fontFamily: fonts['600'], fontSize: 11, color: c.inkMuted }, selected: { fontFamily: fonts['700'], fontSize: 11, color: c.brand } }}
      indicatorColor={c.brandSoft}
      rippleColor={c.brandWash}
      disableTransparentOnScrollEdge
      screenListeners={{ tabPress: () => haptics.selection() }}>
      <NativeTabs.Trigger name="panel">
        <NativeTabs.Trigger.Label>Panel</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }} md="dashboard" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="kampanyalarim">
        <NativeTabs.Trigger.Label>Kampanyalarım</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'tag', selected: 'tag.fill' }} md="sell" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="isletmem">
        <NativeTabs.Trigger.Label>İşletmem</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'storefront', selected: 'storefront.fill' }} md="storefront" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}