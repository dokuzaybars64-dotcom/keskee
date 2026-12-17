/**
 * ÖRNEK VERİ. İşletme adları ve kampanyalar uydurmadır; arka uç (Supabase) bağlanınca
 * bu dosya yerine veritabanı sorguları kullanılacak. Fonksiyon imzaları aynı kalacak.
 */
import mekanlar from './amasya-populer-mekanlar.json';
import { mekanFotolari } from './mekan-fotolari';
import type { Business, Campaign, Category, District } from './types';

export const districts: District[] = [
  { id: 'd1', name: 'Merkez', slug: 'merkez', order: 1 },
  { id: 'd2', name: 'Merzifon', slug: 'merzifon', order: 2 },
  { id: 'd3', name: 'Suluova', slug: 'suluova', order: 3 },
  { id: 'd4', name: 'Taşova', slug: 'tasova', order: 4 },
  { id: 'd5', name: 'Gümüşhacıköy', slug: 'gumushacikoy', order: 5 },
  { id: 'd6', name: 'Göynücek', slug: 'goynucek', order: 6 },
  { id: 'd7', name: 'Hamamözü', slug: 'hamamozu', order: 7 },
];

export const categories: Category[] = [
  { id: 'kafe', name: 'Kafe' },
  { id: 'kahveci', name: 'Kahveci' },
  { id: 'restoran', name: 'Restoran' },
  { id: 'pastane', name: 'Pastane' },
  { id: 'kahvalti', name: 'Kahvaltı' },
];

/** Türü kategoriye çevirir: Kahveci → kahveci, Kafe → kafe, Pastane / Fırın → pastane, diğerleri → restoran. */
const turToCategory = (tur: string) => {
  const t = tur.toLocaleLowerCase('tr');
  if (t.startsWith('kahveci')) return 'kahveci';
  if (t.startsWith('kafe')) return 'kafe';
  if (t.includes('pastane') || t.includes('fırın')) return 'pastane';
  return 'restoran';
};

/**
 * Amasya'nın popüler kafe, kahveci, pastane ve restoranları (amasya-populer-mekanlar.json).
 * Gerçek işletmeler; üye olmadıkları için kampanyaları yok. Adres, telefon ve görsel Google
 * Haritalar'dan alındı; görseller yalnızca demo içindir, yayınlanmayacak.
 */
const populerMekanlar: Business[] = Object.values(mekanlar).flat().map((m, i) => ({
  id: `m-${m.id}`,
  ownerId: '',
  slug: m.id,
  name: m.ad,
  districtId: m.ilce,
  categoryId: turToCategory(m.tur),
  description: m.one_cikan,
  address: m.adres,
  phone: m.telefon,
  hours: '',
  photoTones: [i % 6, (i + 2) % 6],
  photo: mekanFotolari[m.id] ?? (m.foto || undefined),
  premium: false,
  status: 'onayli',
}));

/** Örnek üye işletmelerin konumları yaklaşıktır (işletmeler uydurma); yalnızca "Yakınımda" denemesi için. */
export const businesses: Business[] = [
  ...populerMekanlar,
  { id: 'b1', ownerId: 'u-isyeri', slug: 'yesilirmak-kafe', name: 'Yeşilırmak Kafe', districtId: 'd1', categoryId: 'kafe', description: 'Irmak kenarında kahve, tatlı ve kitap köşesi.', address: 'Hatuniye Mah.', phone: '0358 000 00 01', hours: '08:00 - 23:00', photoTones: [0, 3, 1], premium: true, status: 'onayli', konum: { lat: 40.6527, lng: 35.8331 } },
  { id: 'b2', ownerId: 'u-2', slug: 'konak-sofrasi', name: 'Konak Sofrası', districtId: 'd1', categoryId: 'restoran', description: 'Ev yemekleri, Amasya keşkeği ve bamya çorbası.', address: 'Yalıboyu', phone: '0358 000 00 02', hours: '11:00 - 22:00', photoTones: [2, 4], premium: false, status: 'onayli', konum: { lat: 40.6512, lng: 35.8347 } },
  { id: 'b3', ownerId: 'u-3', slug: 'elma-pastanesi', name: 'Elma Pastanesi', districtId: 'd1', categoryId: 'pastane', description: 'Elmalı tatlılar, yaş pasta ve börek.', address: 'Ziya Paşa Bulvarı', phone: '0358 000 00 03', hours: '07:30 - 21:00', photoTones: [1, 5], premium: false, status: 'onayli', konum: { lat: 40.6489, lng: 35.8372 } },
  { id: 'b4', ownerId: 'u-4', slug: 'harsene-kahvalti', name: 'Harşena Kahvaltı Evi', districtId: 'd1', categoryId: 'kahvalti', description: 'Serpme kahvaltı, kale manzaralı teras.', address: 'Kale Yolu', phone: '0358 000 00 04', hours: '08:00 - 15:00', photoTones: [4, 0], premium: true, status: 'onayli', konum: { lat: 40.6556, lng: 35.8298 } },
  { id: 'b5', ownerId: 'u-5', slug: 'merzifon-ocakbasi', name: 'Merzifon Ocakbaşı', districtId: 'd2', categoryId: 'restoran', description: 'Kömür ateşinde kebap ve pide.', address: 'Cumhuriyet Cad.', phone: '0358 000 00 05', hours: '11:00 - 23:00', photoTones: [3, 2], premium: false, status: 'onayli', konum: { lat: 40.8735, lng: 35.4631 } },
  { id: 'b6', ownerId: 'u-6', slug: 'kervan-kahvesi', name: 'Kervan Kahvesi', districtId: 'd2', categoryId: 'kafe', description: 'Üçüncü nesil kahve ve ev yapımı kurabiye.', address: 'Taşhan yanı', phone: '0358 000 00 06', hours: '09:00 - 22:00', photoTones: [5, 1], premium: false, status: 'onayli', konum: { lat: 40.8742, lng: 35.4652 } },
  { id: 'b7', ownerId: 'u-7', slug: 'suluova-lokantasi', name: 'Suluova Lokantası', districtId: 'd3', categoryId: 'restoran', description: 'Esnaf lokantası, günlük tencere yemekleri.', address: 'Atatürk Cad.', phone: '0358 000 00 07', hours: '10:30 - 20:00', photoTones: [0, 2], premium: false, status: 'onayli', konum: { lat: 40.8318, lng: 35.6476 } },
  { id: 'b8', ownerId: 'u-8', slug: 'tasova-bahce', name: 'Bahçe Kafe Taşova', districtId: 'd4', categoryId: 'kafe', description: 'Bahçede çay, gözleme ve tost.', address: 'Merkez Mah.', phone: '0358 000 00 08', hours: '09:00 - 22:00', photoTones: [1, 3], premium: false, status: 'onayli', konum: { lat: 40.76, lng: 36.323 } },
  { id: 'b9', ownerId: 'u-9', slug: 'gumus-pide', name: 'Gümüş Pide Salonu', districtId: 'd5', categoryId: 'restoran', description: 'Kıymalı ve kuşbaşılı pide, ayran.', address: 'Çarşı', phone: '0358 000 00 09', hours: '11:00 - 21:00', photoTones: [2, 0], premium: false, status: 'onayli', konum: { lat: 40.8728, lng: 35.215 } },
  { id: 'b10', ownerId: 'u-10', slug: 'goynucek-kahvalti', name: 'Yayla Kahvaltı', districtId: 'd6', categoryId: 'kahvalti', description: 'Köy tereyağı ve bal ile kahvaltı.', address: 'Çarşı Mah.', phone: '0358 000 00 10', hours: '08:00 - 14:00', photoTones: [4, 5], premium: false, status: 'onayli', konum: { lat: 40.399, lng: 35.524 } },
];

/** Erken erişim örneği hep "yakında açılıyor" görünsün: yarın saat 10:00. */
const yarinOnda = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
};

export const campaigns: Campaign[] = [
  { id: 'c1', businessId: 'b1', title: 'Filtre kahve %30 indirimli', description: 'Hafta içi 14:00 - 17:00 arası tüm filtre kahvelerde.', type: 'yuzde', value: 30, startsAt: '2026-12-01', endsAt: '2027-01-15', validDays: 'Pazartesi - Cuma', gunler: [1, 2, 3, 4, 5], saat: { bas: '14:00', bit: '17:00' }, featured: true, status: 'yayinda' },
  { id: 'c2', businessId: 'b1', title: 'Tatlı yanına çay bizden', description: 'Her tatlı siparişine bir bardak çay ücretsiz.', type: 'diger', startsAt: '2026-12-10', endsAt: '2026-12-31', featured: false, status: 'yayinda' },
  { id: 'c3', businessId: 'b2', title: 'Keşkek + ayran 180 TL', description: 'Öğle menüsü, 12:00 - 15:00.', type: 'sabit-fiyat', value: 180, startsAt: '2026-12-01', endsAt: '2027-02-28', saat: { bas: '12:00', bit: '15:00' }, featured: false, status: 'yayinda' },
  { id: 'c4', businessId: 'b3', title: 'Elmalı turta 1 alana 1 bedava', description: 'Salı ve perşembe günleri geçerli.', type: 'bir-alana-bir', startsAt: '2026-12-05', endsAt: '2026-12-20', validDays: 'Salı, Perşembe', gunler: [2, 4], featured: true, status: 'yayinda' },
  { id: 'c5', businessId: 'b4', title: 'Serpme kahvaltı %20 indirim', description: '4 kişi ve üzeri masalarda hafta içi.', type: 'yuzde', value: 20, startsAt: '2026-12-01', endsAt: '2027-01-31', conditions: 'Rezervasyonla geçerlidir.', gunler: [1, 2, 3, 4, 5], featured: true, status: 'yayinda' },
  { id: 'c6', businessId: 'b5', title: 'Adana dürüm + ayran 220 TL', description: 'Gün boyu geçerli.', type: 'sabit-fiyat', value: 220, startsAt: '2026-12-01', endsAt: '2027-01-10', featured: false, status: 'yayinda' },
  { id: 'c7', businessId: 'b6', title: 'İkinci kahve %50', description: 'Aynı siparişte ikinci kahve yarı fiyatına.', type: 'yuzde', value: 50, startsAt: '2026-12-01', endsAt: '2027-01-05', featured: true, status: 'yayinda' },
  { id: 'c8', businessId: 'b7', title: 'Öğrenciye %15', description: 'Öğrenci belgesiyle tüm menüde.', type: 'yuzde', value: 15, startsAt: '2026-09-01', endsAt: '2027-06-30', featured: false, status: 'yayinda' },
  { id: 'c9', businessId: 'b8', title: 'Gözleme + çay 120 TL', description: 'Hafta sonu kahvaltı saatlerinde.', type: 'sabit-fiyat', value: 120, startsAt: '2026-12-01', endsAt: '2027-03-01', validDays: 'Cumartesi, Pazar', gunler: [6, 0], saat: { bas: '08:00', bit: '12:00' }, featured: false, status: 'yayinda' },
  { id: 'c10', businessId: 'b9', title: '2 pide alana ayranlar bedava', description: 'Masada servis için geçerli.', type: 'diger', startsAt: '2026-12-01', endsAt: '2027-01-31', featured: false, status: 'yayinda' },
  { id: 'c11', businessId: 'b10', title: 'Kahvaltıda %10 indirim', description: 'Hafta içi her gün.', type: 'yuzde', value: 10, startsAt: '2026-12-01', endsAt: '2027-02-15', gunler: [1, 2, 3, 4, 5], featured: false, status: 'yayinda' },
  { id: 'c14', businessId: 'b3', title: 'Hafta sonu tüm tatlılarda %40', description: 'Vitrindeki bütün tatlılar, paket dahil.', type: 'yuzde', value: 40, startsAt: '2026-12-01', endsAt: '2027-01-31', validDays: 'Cumartesi, Pazar', gunler: [6, 0], featured: false, status: 'yayinda', plus: 'ozel' },
  { id: 'c15', businessId: 'b4', title: 'İki kişilik serpme kahvaltı 450 ₺', description: 'Kale manzaralı terasta, sınırsız çayla.', type: 'sabit-fiyat', value: 450, startsAt: '2026-12-15', endsAt: '2027-01-31', conditions: 'Hafta sonu rezervasyonla.', featured: false, status: 'yayinda', plus: 'erken', herkeseAcilis: yarinOnda() },
  { id: 'c12', businessId: 'b1', title: 'Yılbaşı menüsü', description: 'Onay bekleyen örnek kampanya.', type: 'diger', startsAt: '2026-12-25', endsAt: '2027-01-01', featured: false, status: 'onay-bekliyor' },
  { id: 'c13', businessId: 'b2', title: 'Kasım menüsü', description: 'Süresi dolmuş örnek kampanya.', type: 'sabit-fiyat', value: 150, startsAt: '2026-11-01', endsAt: '2026-11-30', featured: false, status: 'suresi-doldu' },
];
