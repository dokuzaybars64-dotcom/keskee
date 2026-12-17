/**
 * KEEPARA MAĞAZASI. Coin ile işyeri ödülü (kupon) alınır; ürünler, fiyatları ve stokları
 * yönetici panelinden gelir. Alınan kupon "Ödüllerim"e düşer ve kasada kodla kullanılır.
 */
import { kodUret } from '@/lib/cark';
import { keskeePayi, type MagazaUrunu } from './ayarlar';
import { useAyarlar } from './ayarlar-context';
import { useCuzdan, type KazanimSonucu, type Kupon } from './cuzdan';

export function useMagaza() {
  const { ayarlar, guncelle, isletmeAyari } = useAyarlar();
  const z = useCuzdan();
  const urunler = ayarlar.magaza.filter((u) => u.aktif);

  const al = (userId: string, u: MagazaUrunu): KazanimSonucu & { kupon?: Kupon } => {
    const guncel = ayarlar.magaza.find((x) => x.id === u.id);
    if (!guncel || !guncel.aktif) return { hata: 'Bu ödül artık yok.' };
    if (guncel.stok === 0) return { hata: 'Bu ödül tükendi.' };
    const r = z.harca(userId, guncel.bedel, `Mağaza: ${guncel.ad}`, 'magaza');
    if ('hata' in r) return r;
    if (guncel.stok != null)
      guncelle((a) => ({ ...a, magaza: a.magaza.map((x) => (x.id === u.id ? { ...x, stok: Math.max(0, (x.stok ?? 1) - 1) } : x)) }));
    const simdi = new Date();
    const kupon: Kupon = {
      id: `kpn-${simdi.getTime()}`,
      odulId: guncel.id,
      baslik: guncel.ad,
      businessId: guncel.businessId,
      kod: kodUret(),
      kazanildi: simdi.toISOString(),
      sonGun: new Date(simdi.getTime() + guncel.gecerlilikGun * 86_400_000).toISOString(),
      keskeePayi: keskeePayi(ayarlar, isletmeAyari(guncel.businessId)),
    };
    z.kuponEkle(userId, kupon);
    return { ...r, kupon };
  };

  return { urunler, al };
}
