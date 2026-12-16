import type { Business } from '@/data';
import { useBasvurular } from '@/lib/basvurular';
import { etkinPaket, maviTik } from './ayarlar';
import { useAyarlar } from './ayarlar-context';

/**
 * Vergi levhası onaylı mı: işletme sahibinin başvurusu varsa onun durumu; başvurusu olmayan örnek
 * üye işletmeler (sahibi olan) onaylı sayılır. Üye olmayan popüler mekanların levhası yoktur.
 */
export function useVergiOnayli(b: Pick<Business, 'ownerId' | 'status'> | undefined) {
  const { basvurular } = useBasvurular();
  if (!b?.ownerId) return false;
  const basvuru = basvurular.find((x) => x.ownerId === b.ownerId);
  return basvuru ? basvuru.status === 'onayli' : b.status === 'onayli';
}

/** İşletme kartı ve detayı için: geçerli paket ve mavi tik. */
export function useIsletmeRozeti(b: Business | undefined) {
  const { isletmeAyari } = useAyarlar();
  const vergiOnayli = useVergiOnayli(b);
  const ayar = isletmeAyari(b?.id ?? '');
  const paket = b ? etkinPaket(ayar) : 'ucretsiz';
  return { ayar, paket, premium: paket !== 'ucretsiz', maviTik: b ? maviTik(ayar, vergiOnayli) : maviTik(ayar, false) };
}
