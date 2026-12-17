/**
 * ÖDÜL ÇARKI. Hak sayısı, ödüller, çıkma şansları, stok ve tarih aralığı yönetici panelindeki
 * ayarlardan (src/ekosistem) okunur. Çark ücretsizdir; parayla çevrilmez. Kazanılan coin bakiyeye,
 * Plus günü üyeliğe, işyeri ödülü "Ödüllerim"e yazılır.
 */
import { odulAdi, etkinDilimler, dilimSec, keskeePayi, type CarkOdulu } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useCuzdan, type Kupon } from '@/ekosistem/cuzdan';

export type { Kupon };

export type KuponDurumu = 'aktif' | 'kullanildi' | 'suresi-doldu';

export const kuponDurumu = (k: Kupon, simdi = new Date()): KuponDurumu =>
  k.kullanildi ? 'kullanildi' : new Date(k.sonGun) < simdi ? 'suresi-doldu' : 'aktif';

export const kalanGun = (k: Kupon, simdi = new Date()) =>
  Math.max(0, Math.ceil((new Date(k.sonGun).getTime() - simdi.getTime()) / 86_400_000));

/** Gece yarısına (yeni günlük haklara) kalan süre. */
export function sonrakiHakMetni(simdi = new Date()) {
  const yarin = new Date(simdi);
  yarin.setHours(24, 0, 0, 0);
  const dk = Math.max(1, Math.round((yarin.getTime() - simdi.getTime()) / 60_000));
  const saat = Math.floor(dk / 60);
  return saat > 0 ? `${saat} saat ${dk % 60} dakika sonra` : `${dk} dakika sonra`;
}

/** Kasada gösterilen tek kullanımlık ödül kodu. */
export const kodUret = () => {
  const h = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
  return 'KSK-' + Array.from({ length: 5 }, () => h[Math.floor(Math.random() * h.length)]).join('');
};

export type CevirmeSonucu = { odul: CarkOdulu; ad: string; kupon?: Kupon };

/** Çark ekranının ihtiyaç duyduğu her şey. */
export function useCark() {
  const { ayarlar, guncelle, isletmeAyari } = useAyarlar();
  const z = useCuzdan();
  const dilimler = etkinDilimler(ayarlar);

  return {
    dilimler,
    hesap: (userId?: string) => ({ kuponlar: z.cuzdan(userId).kuponlar }),
    kullan: z.kuponKullan,
    hakkiYenile: z.hakkiYenile,
    /** Bir hak düşer ve sonucu seçer; hak yoksa null. Ödül, `uygula` ile dönüş bitince yazılır. */
    cevir: (userId: string): { dilim: number; uygula: () => CevirmeSonucu } | null => {
      if (!dilimler.length || !z.carkHakKullan(userId)) return null;
      const dilim = dilimSec(dilimler);
      const odul = dilimler[dilim].odul;
      const ad = odulAdi(ayarlar, odul);
      return {
        dilim,
        uygula: () => {
          // Stoklu ödülde stok bir azalır.
          if (odul.stok != null && odul.stok > 0)
            guncelle((a) => ({ ...a, cark: { ...a.cark, oduller: a.cark.oduller.map((o) => (o.id === odul.id ? { ...o, stok: Math.max(0, (o.stok ?? 1) - 1) } : o)) } }));
          if (odul.tur === 'coin') z.coinEkle(userId, odul.deger, `Çark: ${ad}`, 'cark');
          if (odul.tur === 'plus-gunu') z.plusGunuEkle(userId, odul.deger);
          if (odul.tur === 'isyeri' && odul.businessId) {
            const simdi = new Date();
            const kupon: Kupon = {
              id: `kpn-${simdi.getTime()}`,
              odulId: odul.id,
              baslik: ad,
              businessId: odul.businessId,
              kod: kodUret(),
              kazanildi: simdi.toISOString(),
              sonGun: new Date(simdi.getTime() + 7 * 86_400_000).toISOString(),
              keskeePayi: keskeePayi(ayarlar, isletmeAyari(odul.businessId)),
            };
            z.kuponEkle(userId, kupon);
            return { odul, ad, kupon };
          }
          return { odul, ad };
        },
      };
    },
  };
}
