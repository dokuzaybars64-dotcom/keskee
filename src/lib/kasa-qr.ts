/**
 * KASA QR KODU. Her üye işletmenin kasasında tek bir QR durur; müşteri kampanyayı kullanırken
 * onu okutur. QR'ın içeriği uygulamanın bağlantısıdır: telefonun kendi kamerasıyla okutulursa
 * keskee açılır ve işletmenin sayfasına gider.
 *
 *   keskee://kasa/<işletme kimliği>?k=<6 haneli kasa kodu>
 *
 * Kasa kodu işletme kimliğinden türetilir; aynı kod QR'ın altında da yazar, kamera açılamazsa
 * müşteri elle yazar. Sunucu gelene kadar doğrulama telefonda yapılır. Sunucu gelince kod
 * sunucuda imzalanacak ve işletme isterse yenileyebilecek (eski çıktılar geçersiz kalır).
 */
import { getBusiness } from '@/data';

const TUZ = 'keskee-kasa-1';
// Karışmasın diye 0/O, 1/I yok.
const HARFLER = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** İşletmenin 6 haneli kasa kodu (ör. "K7M2QD"). Her zaman aynıdır. */
export function kasaKodu(businessId: string) {
  const s = `${TUZ}:${businessId}`;
  let h1 = 5381;
  let h2 = 52711;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + ch) >>> 0;
    h2 = ((h2 << 7) ^ (h2 >>> 3) ^ ch) >>> 0;
  }
  let n = h1 ^ (h2 * 31);
  let kod = '';
  for (let i = 0; i < 6; i++) {
    kod += HARFLER[(n >>> 0) % HARFLER.length];
    n = Math.floor((n >>> 0) / HARFLER.length) + h2 * (i + 1);
  }
  return kod;
}

/** QR'a yazılan içerik. */
export const kasaQrIcerigi = (businessId: string) => `keskee://kasa/${encodeURIComponent(businessId)}?k=${kasaKodu(businessId)}`;

/** Kodu görünür biçimde yazar: "K7M 2QD". */
export const kasaKoduYaz = (kod: string) => `${kod.slice(0, 3)} ${kod.slice(3)}`;

export type OkumaSonucu = { ok: true; businessId: string } | { ok: false; neden: string };

/**
 * Okunan QR'ı çözer ve beklenen işletmeyle karşılaştırır. Başka bir işletmenin QR'ı okunursa
 * hangi işletmeye ait olduğunu söyler; keskee'ye ait olmayan QR'larda sade bir uyarı verir.
 */
export function kasaQrOku(veri: string, beklenen: string): OkumaSonucu {
  const m = /^keskee:\/\/kasa\/([^?#]+)\?k=([A-Z0-9]{6})$/i.exec(veri.trim());
  if (!m) return { ok: false, neden: 'Bu bir keskee kasa kodu değil. Kasadaki keskee QR’ını okut.' };
  const id = decodeURIComponent(m[1]);
  if (kasaKodu(id) !== m[2].toUpperCase()) return { ok: false, neden: 'Bu QR okunamadı ya da eski. İşletmeden yenisini iste.' };
  if (id !== beklenen) {
    const ad = getBusiness(id)?.name;
    return { ok: false, neden: ad ? `Bu QR ${ad} kasasına ait. Kampanyayı kullandığın işletmenin QR’ını okut.` : 'Bu QR başka bir işletmeye ait.' };
  }
  return { ok: true, businessId: id };
}

/** Elle yazılan kasa kodunu doğrular (boşluk ve küçük harf fark etmez). */
export function kasaKoduDogru(businessId: string, yazilan: string) {
  return yazilan.replace(/\s/g, '').toUpperCase() === kasaKodu(businessId);
}
