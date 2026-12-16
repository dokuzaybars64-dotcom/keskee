/**
 * KAMPANYA BİLDİRİMLERİ.
 *
 * Şimdilik sunucu yok: "gönderim" aynı telefonda yerel bildirimle taklit edilir ve yalnızca bu
 * cihazdaki müşteri tercihi uygunsa gösterilir. İleride gerçek gönderim Supabase + Expo Push
 * Service ile yapılacak: müşterinin ExponentPushToken'ı `pushTokenAl` ile alınıp sunucuya kaydedilir,
 * kampanya onaylanınca sunucu tercihleri uygun müşterilere gönderir. EAS projectId yoksa
 * (ör. Expo Go) token alınmaz ve sessizce demo moduna düşülür.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Linking, Platform } from 'react-native';

import { useAuth } from '@/lib/auth';

// Bildirimler yalnızca telefonda; web önizlemesinde yerel bildirim yok.
const destekli = Platform.OS !== 'web';

// Uygulama öndeyken de bildirim görünsün.
if (destekli) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Bildirime dokununca ilgili ekranı açar (uygulama kapalıyken bildirimle açıldıysa da). */
function BildirimDinleyici() {
  const son = Notifications.useLastNotificationResponse();
  const islenen = useRef<string | null>(null);
  useEffect(() => {
    if (!son) return;
    const id = son.notification.request.identifier;
    if (islenen.current === id) return;
    islenen.current = id;
    const url = son.notification.request.content.data?.url;
    // Uygulama bildirimle açıldıysa gezinme hazır olsun diye kısa bekle.
    if (typeof url === 'string') setTimeout(() => router.push(url as Href), 300);
  }, [son]);
  return null;
}

export type BildirimKapsami = 'favoriler' | 'ilce';

/** Bu cihazdaki müşterinin bildirim tercihi. */
export type BildirimTercihi = {
  acik: boolean;
  kapsam: BildirimKapsami;
};

/** Bu cihazda en son giriş yapan müşterinin ilçesi (yoksa tüm Amasya) ve favorileri. */
type MusteriBilgisi = { ilceId?: string; favoriler: string[] };

export type GonderimSonucu = 'gonderildi' | 'tercih-kapali' | 'hedef-disi' | 'izin-yok';

export type KampanyaBildirimi = {
  isletmeAdi: string;
  baslik: string;
  businessId?: string;
  districtId?: string;
  /** Bildirime dokununca açılacak ekran. */
  url: string;
};

/** Gerçek push için Expo push token'ı. projectId yoksa ya da Expo Go Android'de null döner, hata fırlatmaz. */
export async function pushTokenAl(): Promise<string | null> {
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId || !Device.isDevice) return null;
    if (Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return null;
    const t = await Notifications.getExpoPushTokenAsync({ projectId });
    return t.data;
  } catch {
    return null;
  }
}

/** Bildirim izni ister; reddedilmişse Ayarlar'a yönlendirir. */
async function izinIste(): Promise<boolean> {
  if (!destekli) return false;
  try {
    const mevcut = await Notifications.getPermissionsAsync();
    if (mevcut.granted) return true;
    if (mevcut.canAskAgain) {
      const yeni = await Notifications.requestPermissionsAsync();
      if (yeni.granted) return true;
    }
    Alert.alert('Bildirim izni kapalı', 'Kampanya bildirimlerini almak için telefonun Ayarlar bölümünden keskee bildirimlerini aç.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Ayarlar’dan aç', onPress: () => Linking.openSettings() },
    ]);
    return false;
  } catch {
    return false;
  }
}

type Ctx = {
  tercih: BildirimTercihi;
  /** Ana anahtar. Açılırken izin istenir; izin yoksa kapalı kalır. */
  ac: (acik: boolean) => Promise<void>;
  kapsamSec: (k: BildirimKapsami) => void;
  /** Kampanya bildirimini (demo: bu telefonda yerel bildirim olarak) gönderir. */
  kampanyaBildir: (b: KampanyaBildirimi) => Promise<GonderimSonucu>;
};

const BildirimContext = createContext<Ctx | null>(null);

export function BildirimProvider({ children }: { children: ReactNode }) {
  const { user, favorites } = useAuth();
  const [tercih, setTercih] = useState<BildirimTercihi>({ acik: true, kapsam: 'ilce' });
  const musteri = useRef<MusteriBilgisi>({ favoriler: [] });

  // Müşteri girişliyken ilçe ve favoriler hatırlanır; başka hesaba geçince de cihazda kalır.
  useEffect(() => {
    if (user?.role === 'musteri') musteri.current = { ilceId: user.districtId, favoriler: favorites };
  }, [user?.role, user?.districtId, favorites]);

  const ac = async (acik: boolean) => {
    if (acik && !(await izinIste())) return;
    if (acik) void pushTokenAl(); // İleride sunucuya kaydedilecek.
    setTercih((t) => ({ ...t, acik }));
  };

  const kampanyaBildir = async (b: KampanyaBildirimi): Promise<GonderimSonucu> => {
    if (!tercih.acik) return 'tercih-kapali';
    const m = musteri.current;
    const hedef =
      tercih.kapsam === 'favoriler'
        ? !!b.businessId && m.favoriler.includes(b.businessId)
        : !m.ilceId || !b.districtId || m.ilceId === b.districtId;
    if (!hedef) return 'hedef-disi';
    if (!destekli) return 'izin-yok';
    if (!(await izinIste())) return 'izin-yok';
    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: b.isletmeAdi, body: b.baslik, data: { url: b.url } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2 },
      });
      return 'gonderildi';
    } catch {
      return 'izin-yok';
    }
  };

  return (
    <BildirimContext.Provider value={{ tercih, ac, kapsamSec: (kapsam) => setTercih((t) => ({ ...t, kapsam })), kampanyaBildir }}>
      {destekli ? <BildirimDinleyici /> : null}
      {children}
    </BildirimContext.Provider>
  );
}

export function useBildirim() {
  const ctx = useContext(BildirimContext);
  if (!ctx) throw new Error('useBildirim, BildirimProvider içinde kullanılmalı');
  return ctx;
}
