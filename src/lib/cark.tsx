/**
 * HAFTALIK ÜCRETSİZ ÇARK (GEÇİCİ). Sunucu bağlanana kadar haklar ve kazanılan ödüller
 * yalnızca telefonda, uygulama açıkken tutulur. Ödüller örnek veridir (kurgusal işletmeler b1–b10).
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

export type DilimRengi = 'brand' | 'deep' | 'gold' | 'bos';

export type Odul = {
  id: string;
  /** Çarkın üstünde yazan kısa ad. */
  kisa: string;
  baslik: string;
  /** Ödülün kullanılacağı işletme; boşsa "Bu sefer olmadı" dilimidir. */
  businessId?: string;
  renk: DilimRengi;
  /** Çıkma ağırlığı (büyük ödül nadir). */
  agirlik: number;
};

/** Çark dilimleri, saat yönünde, en üstten başlayarak. */
export const oduller: Odul[] = [
  { id: 'kahve', kisa: 'Kahve', baslik: 'Ücretsiz filtre kahve', businessId: 'b6', renk: 'brand', agirlik: 16 },
  { id: 'tatli', kisa: 'Tatlı', baslik: 'Ücretsiz elmalı tatlı', businessId: 'b3', renk: 'deep', agirlik: 14 },
  { id: 'yuzde20', kisa: '%20', baslik: 'Hesapta %20 indirim', businessId: 'b2', renk: 'brand', agirlik: 12 },
  { id: 'olmadi-1', kisa: 'Olmadı', baslik: 'Bu sefer olmadı', renk: 'bos', agirlik: 15 },
  { id: 'kahvalti', kisa: 'Kahvaltı', baslik: '2 kişilik serpme kahvaltı', businessId: 'b4', renk: 'gold', agirlik: 3 },
  { id: 'cay', kisa: 'Çay', baslik: 'Ücretsiz çay ve kurabiye', businessId: 'b1', renk: 'deep', agirlik: 15 },
  { id: 'pide', kisa: '%15', baslik: 'Pidede %15 indirim', businessId: 'b9', renk: 'brand', agirlik: 10 },
  { id: 'olmadi-2', kisa: 'Olmadı', baslik: 'Bu sefer olmadı', renk: 'bos', agirlik: 15 },
];

export type Kupon = {
  id: string;
  odulId: string;
  baslik: string;
  businessId: string;
  kod: string;
  kazanildi: string; // ISO
  sonGun: string; // ISO, kazanıldıktan 7 gün sonra
  kullanildi?: string; // ISO
};

export type KuponDurumu = 'aktif' | 'kullanildi' | 'suresi-doldu';

export const kuponDurumu = (k: Kupon, simdi = new Date()): KuponDurumu =>
  k.kullanildi ? 'kullanildi' : new Date(k.sonGun) < simdi ? 'suresi-doldu' : 'aktif';

export const kalanGun = (k: Kupon, simdi = new Date()) =>
  Math.max(0, Math.ceil((new Date(k.sonGun).getTime() - simdi.getTime()) / 86_400_000));

/** Haftanın başlangıcı: pazartesi 00:00 (yerel saat). */
export function haftaBasi(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

/** Bir sonraki ücretsiz hakka kalan süre, okunur metin olarak. */
export function sonrakiHakMetni(simdi = new Date()) {
  const sonraki = haftaBasi(simdi);
  sonraki.setDate(sonraki.getDate() + 7);
  const dk = Math.max(1, Math.round((sonraki.getTime() - simdi.getTime()) / 60_000));
  const gun = Math.floor(dk / 1440);
  const saat = Math.floor((dk % 1440) / 60);
  if (gun > 0) return `${gun} gün ${saat} saat sonra`;
  return `${saat} saat ${dk % 60} dakika sonra`;
}

const kodUret = () => {
  const h = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
  return 'KSK-' + Array.from({ length: 5 }, () => h[Math.floor(Math.random() * h.length)]).join('');
};

/** Ağırlıklara göre rastgele dilim seçer. */
export function dilimSec() {
  const toplam = oduller.reduce((t, o) => t + o.agirlik, 0);
  let r = Math.random() * toplam;
  for (let i = 0; i < oduller.length; i++) {
    r -= oduller[i].agirlik;
    if (r < 0) return i;
  }
  return 0;
}

type Hesap = { sonHafta?: string; kuponlar: Kupon[] };

type Ctx = {
  hesap: (userId?: string) => Hesap;
  hakVar: (userId?: string) => boolean;
  /** Çevirmenin sonucunu kaydeder; ödül kazanıldıysa kuponu döndürür. */
  kaydet: (userId: string, dilim: number) => Kupon | null;
  kullan: (userId: string, kuponId: string) => void;
  /** Yalnızca geliştirme: bu haftanın hakkını yeniler. */
  hakkiYenile: (userId: string) => void;
};

const CarkContext = createContext<Ctx | null>(null);
const bos: Hesap = { kuponlar: [] };

export function CarkProvider({ children }: { children: ReactNode }) {
  const [hesaplar, setHesaplar] = useState<Record<string, Hesap>>({});
  const guncelle = (userId: string, f: (h: Hesap) => Hesap) => setHesaplar((s) => ({ ...s, [userId]: f(s[userId] ?? bos) }));
  const hesap = (userId?: string) => (userId ? (hesaplar[userId] ?? bos) : bos);
  const buHafta = () => haftaBasi().toISOString();

  const kaydet = (userId: string, dilim: number) => {
    const o = oduller[dilim];
    const simdi = new Date();
    const kupon: Kupon | null = o.businessId
      ? {
          id: `kpn-${simdi.getTime()}`,
          odulId: o.id,
          baslik: o.baslik,
          businessId: o.businessId,
          kod: kodUret(),
          kazanildi: simdi.toISOString(),
          sonGun: new Date(simdi.getTime() + 7 * 86_400_000).toISOString(),
        }
      : null;
    guncelle(userId, (h) => ({ sonHafta: buHafta(), kuponlar: kupon ? [kupon, ...h.kuponlar] : h.kuponlar }));
    return kupon;
  };

  return (
    <CarkContext.Provider
      value={{
        hesap,
        hakVar: (userId) => !!userId && hesap(userId).sonHafta !== buHafta(),
        kaydet,
        kullan: (userId, kuponId) =>
          guncelle(userId, (h) => ({
            ...h,
            kuponlar: h.kuponlar.map((k) => (k.id === kuponId ? { ...k, kullanildi: new Date().toISOString() } : k)),
          })),
        hakkiYenile: (userId) => guncelle(userId, (h) => ({ ...h, sonHafta: undefined })),
      }}>
      {children}
    </CarkContext.Provider>
  );
}

export function useCark() {
  const ctx = useContext(CarkContext);
  if (!ctx) throw new Error('useCark, CarkProvider içinde kullanılmalı');
  return ctx;
}
