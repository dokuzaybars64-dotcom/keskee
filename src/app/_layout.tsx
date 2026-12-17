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
import { AyarlarProvider } from '@/ekosistem/ayarlar-context';
import { CekilisProvider } from '@/ekosistem/cekilis';
import { CuzdanProvider } from '@/ekosistem/cuzdan';
import { FotoProvider } from '@/ekosistem/fotograflar';
import { KanitProvider } from '@/ekosistem/kanitlar';
import { AuthProvider } from '@/lib/auth';
import { BasvuruProvider } from '@/lib/basvurular';
import { BildirimProvider } from '@/lib/bildirim';
import { KampanyaTalepProvider } from '@/lib/kampanya-talepleri';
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
      <AyarlarProvider>
      <BasvuruProvider>
      <FotoProvider>
      <CuzdanProvider>
      <KanitProvider>
      <CekilisProvider>
      <BildirimProvider>
      <KampanyaTalepProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerTintColor: c.brandText,
            headerTitleStyle: { fontFamily: fonts['700'], color: c.ink },
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
          }}>
          {/* Müşteri modu (tabs), üye iş yeri modu (isyeri), yönetici; detay ekranları ortak ve üstte açılır. */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'keskee' }} />
          <Stack.Screen name="(isyeri)" options={{ headerShown: false, title: 'keskee İş Yeri' }} />
          <Stack.Screen name="isletme/[slug]" options={{ title: '', headerTransparent: true }} />
          <Stack.Screen name="kampanya/[id]" options={{ title: '', headerTransparent: true }} />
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
          <Stack.Screen name="tanitim" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="giris" options={{ title: 'Giriş yap' }} />
          <Stack.Screen name="hesabim" options={{ title: 'Hesabım' }} />
          <Stack.Screen
            name="kampanyalar"
            options={{
              title: 'Kampanyalar',
              headerLargeTitleEnabled: true,
              headerLargeTitleShadowVisible: false,
              headerStyle: { backgroundColor: c.surface },
              headerLargeStyle: { backgroundColor: c.surface },
              headerLargeTitleStyle: { fontFamily: fonts['800'], color: c.ink },
            }}
          />
          <Stack.Screen name="oduller" options={{ title: 'Ödüllerim' }} />
          <Stack.Screen name="plus" options={{ title: 'keskee Plus' }} />
          <Stack.Screen name="isyeri/kampanya-yeni" options={{ title: 'Yeni kampanya' }} />
          <Stack.Screen name="isyeri/paketler" options={{ title: 'Paketler' }} />
          <Stack.Screen name="isyeri/qr" options={{ title: 'Kasa QR kodu' }} />
          <Stack.Screen name="kasa/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="yonetici/index" options={{ title: 'Yönetim', headerBackVisible: false }} />
          <Stack.Screen name="yonetici/basvurular" options={{ title: 'Başvurular' }} />
          <Stack.Screen name="yonetici/kampanyalar" options={{ title: 'Kampanya onayları' }} />
          <Stack.Screen name="yonetici/keepara-onaylari" options={{ title: 'Gönderiler' }} />
          <Stack.Screen name="yonetici/keepara" options={{ title: 'KeePara' }} />
          <Stack.Screen name="yonetici/magaza" options={{ title: 'Mağaza' }} />
          <Stack.Screen name="yonetici/oyun" options={{ title: 'Seviye ve görevler' }} />
          <Stack.Screen name="yonetici/cekilis" options={{ title: 'Çekilişler' }} />
          <Stack.Screen name="yonetici/fotograflar" options={{ title: 'Mekan fotoğrafları' }} />
          <Stack.Screen name="isyeri/fotograflar" options={{ title: 'Fotoğraflar' }} />
          <Stack.Screen name="yonetici/bolgeler" options={{ title: 'Bölgeler' }} />
          <Stack.Screen name="yonetici/bolge/[il]/index" options={{ title: 'İl' }} />
          <Stack.Screen name="yonetici/bolge/[il]/[ilce]" options={{ title: 'İlçe' }} />
          <Stack.Screen name="yonetici/[id]" options={{ title: 'Başvuru' }} />
          <Stack.Screen name="yonetici/ayarlar" options={{ title: 'Genel ayarlar' }} />
          <Stack.Screen name="yonetici/cark" options={{ title: 'Çark ödülleri' }} />
          <Stack.Screen name="yonetici/isletmeler" options={{ title: 'İşletme ayarları' }} />
          <Stack.Screen name="yonetici/isletme/[id]" options={{ title: 'İşletme' }} />
        </Stack>
        <LaunchOverlay />
      </ThemeProvider>
      </KampanyaTalepProvider>
      </BildirimProvider>
      </CekilisProvider>
      </KanitProvider>
      </CuzdanProvider>
      </FotoProvider>
      </BasvuruProvider>
      </AyarlarProvider>
    </AuthProvider>
  );
}
