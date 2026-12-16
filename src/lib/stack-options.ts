import type { ComponentProps } from 'react';
import type { Stack } from 'expo-router';

import { fonts, useColors } from '@/theme';

type Options = NonNullable<ComponentProps<typeof Stack>['screenOptions']>;

/** Sekmelerin içindeki Stack'ler için ortak başlık ayarı (iOS büyük başlık). */
export function useTabStackOptions(): Options {
  const c = useColors();
  return {
    headerLargeTitleEnabled: true,
    headerLargeTitleShadowVisible: false,
    headerShadowVisible: false,
    headerTintColor: c.brandText,
    headerStyle: { backgroundColor: c.surface },
    headerLargeStyle: { backgroundColor: c.surface },
    headerTitleStyle: { fontFamily: fonts['700'], color: c.ink },
    headerLargeTitleStyle: { fontFamily: fonts['800'], color: c.ink },
    contentStyle: { backgroundColor: c.surface },
    headerBackButtonDisplayMode: 'minimal',
  };
}
