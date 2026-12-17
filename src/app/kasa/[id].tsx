import { Redirect, useLocalSearchParams, type Href } from 'expo-router';

import { businessesForStaticParams, getBusiness } from '@/data';

/** Web çıktısında üye işletmelerin kasa bağlantıları için sayfa üretilir. */
export function generateStaticParams() {
  return businessesForStaticParams()
    .map((slug) => getBusiness(slug)!)
    .filter((b) => b.ownerId)
    .map((b) => ({ id: b.id }));
}

/**
 * Kasa QR'ı telefonun kendi kamerasıyla okutulursa uygulama bu bağlantıyla açılır
 * (keskee://kasa/<işletme>?k=…). Müşteriyi işletmenin sayfasına, kampanyalarına götürür.
 */
export default function KasaBaglantisi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const b = getBusiness(id);
  return <Redirect href={(b ? `/isletme/${b.slug}` : '/') as Href} />;
}
