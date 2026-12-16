import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { LaunchOverlay } from '@/components/launch-overlay';
import { AuthProvider } from '@/lib/auth';
import { fonts, useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: c.brand, background: c.surface, card: c.surface, text: c.ink, border: c.line },
  };

  return (
    <AuthProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerTintColor: c.brandText,
            headerTitleStyle: { fontFamily: fonts['700'], color: c.ink },
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
          }}>
          {/* Alt menülü ekranlar (Ana sayfa, Kampanyalar, Favoriler, İş yeri); diğerleri üstte açılır. */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'keskee' }} />
          <Stack.Screen name="isletme/[slug]" options={{ title: '', headerTransparent: true }} />
          <Stack.Screen
            name="filtre"
            options={{
              title: 'Filtrele',
              presentation: 'formSheet',
              sheetAllowedDetents: [0.6, 1],
              sheetGrabberVisible: true,
              sheetCornerRadius: 24,
              headerShown: false,
            }}
          />
          <Stack.Screen name="giris" options={{ title: 'Müşteri girişi' }} />
          <Stack.Screen name="hesabim" options={{ title: 'Hesabım' }} />
          <Stack.Screen name="isyeri/giris" options={{ title: 'Üye iş yeri girişi' }} />
          <Stack.Screen name="isyeri/panel" options={{ title: 'İş yeri paneli' }} />
          <Stack.Screen name="isyeri/kampanya-yeni" options={{ title: 'Yeni kampanya' }} />
        </Stack>
        <LaunchOverlay />
      </ThemeProvider>
    </AuthProvider>
  );
}
