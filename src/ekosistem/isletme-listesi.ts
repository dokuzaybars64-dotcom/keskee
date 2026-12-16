import { getBusiness, listBusinesses } from '@/data';
import { useBasvurular } from '@/lib/basvurular';

export type YonetilenIsletme = {
  /** Ayarların tutulduğu kimlik: işletme kaydı varsa onun kimliği, yoksa başvuru kimliği. */
  id: string;
  ad: string;
  vergiOnayli: boolean;
  /** Mekan sayfası (yalnızca yayında olan işletmelerde). */
  slug?: string;
};

/**
 * Yöneticinin ayar verebileceği üye işletmeler: örnek veride sahibi olan işletmeler ve henüz
 * işletme kaydı oluşmamış başvurular. Vergi onayı başvuru durumundan okunur.
 */
export function useYonetilenIsletmeler(): YonetilenIsletme[] {
  const { basvurular } = useBasvurular();
  const kayitli = listBusinesses()
    .filter((b) => b.ownerId)
    .map((b) => {
      const bsv = basvurular.find((x) => x.ownerId === b.ownerId);
      return { id: b.id, ad: b.name, slug: b.slug, vergiOnayli: bsv ? bsv.status === 'onayli' : b.status === 'onayli' };
    });
  const sahipler = new Set(listBusinesses().map((b) => b.ownerId));
  const yeni = basvurular
    .filter((x) => !sahipler.has(x.ownerId))
    .map((x) => ({ id: x.id, ad: x.businessName, vergiOnayli: x.status === 'onayli' }));
  return [...kayitli, ...yeni];
}

export function useYonetilenIsletme(id: string) {
  const liste = useYonetilenIsletmeler();
  return liste.find((x) => x.id === id) ?? (getBusiness(id) ? { id, ad: getBusiness(id)!.name, vergiOnayli: false } : undefined);
}
