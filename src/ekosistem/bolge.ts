/**
 * Bölge (il / ilçe) özetleri: yönetici panelindeki Bölgeler sayfaları için. Uygulamadaki
 * işletmeler şimdilik yalnızca Amasya'da; diğer illerde liste boş görünür.
 */
import { getDistrict, listBusinesses, type Business } from '@/data';
import { uygulamaBolgesi } from '@/data/turkiye';

const bolgesi = (b: Business) => uygulamaBolgesi(getDistrict(b.districtId)?.slug);

/** Bölgedeki yayında işletmeler (üye ve üye olmayan popüler mekanlar). */
export function bolgeIsletmeleri(ilId: string, ilceId?: string) {
  return listBusinesses().filter((b) => {
    const x = bolgesi(b);
    return x.ilId === ilId && (!ilceId || x.ilceId === ilceId);
  });
}
