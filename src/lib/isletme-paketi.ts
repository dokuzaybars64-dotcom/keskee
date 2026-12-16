import { etkinPaket, paketAdi, type Paket } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useIsletmeHesabi } from '@/lib/basvurular';

/** Yeni kampanyada müşterilere bildirim gönderme hakkı: Pro ve Pro Plus paketlerde var, Ücretsiz'de yok. */
export const bildirimHakkiVar = (p: Paket) => p !== 'ucretsiz';

/**
 * Giriş yapmış iş yerinin paketi. Paket ayarı işletme kimliğiyle tutulur; henüz işletme kaydı
 * oluşmamış (yeni başvuru) hesaplarda başvuru kimliği kullanılır.
 */
export function useIsletmePaketi() {
  const { basvuru, business } = useIsletmeHesabi();
  const { isletmeAyari } = useAyarlar();
  const id = business?.id ?? basvuru?.id;
  const paket: Paket = id ? etkinPaket(isletmeAyari(id)) : 'ucretsiz';
  return { id, paket, ad: paketAdi[paket], bildirimHakki: bildirimHakkiVar(paket) };
}
