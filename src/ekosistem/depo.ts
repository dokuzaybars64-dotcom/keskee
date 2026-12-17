/**
 * Ekosistem verisinin deposu. Ekranlar ve context'ler yalnızca bu arayüzü kullanır; Supabase
 * bağlanınca yalnızca `depo` değişkeninin gösterdiği uygulama değişir (ör. `supabaseDepo`).
 * Şimdilik veriler telefonda AsyncStorage ile saklanır (web'de localStorage).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Depo = {
  oku<T>(anahtar: string): Promise<T | null>;
  yaz<T>(anahtar: string, deger: T): Promise<void>;
  sil(anahtar: string): Promise<void>;
};

const ON_EK = 'keskee/';

export const yerelDepo: Depo = {
  async oku<T>(anahtar: string) {
    try {
      const s = await AsyncStorage.getItem(ON_EK + anahtar);
      return s ? (JSON.parse(s) as T) : null;
    } catch {
      return null;
    }
  },
  async yaz(anahtar, deger) {
    try {
      await AsyncStorage.setItem(ON_EK + anahtar, JSON.stringify(deger));
    } catch {
      // Depolama dolu / kapalıysa uygulama çalışmaya devam etsin; veri yalnızca bu oturumda kalır.
    }
  },
  async sil(anahtar) {
    try {
      await AsyncStorage.removeItem(ON_EK + anahtar);
    } catch {}
  },
};

/** Uygulamanın kullandığı depo. */
export const depo: Depo = yerelDepo;

export const ANAHTAR = {
  ayarlar: 'ayarlar-v1',
  cekilis: 'cekilis-v1',
  cuzdanlar: 'cuzdanlar-v1',
  fotograflar: 'fotograflar-v1',
  kanitlar: 'kanitlar-v1',
  oturum: 'oturum-v1',
  tanitim: 'tanitim-v1',
} as const;
