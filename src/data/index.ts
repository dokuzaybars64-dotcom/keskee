/**
 * Veri erişim katmanı. Ekranlar yalnızca bu fonksiyonları kullanır; Supabase bağlanınca
 * yalnızca bu dosyanın içi değişir.
 */
import { businesses, campaigns, categories, districts } from './ornek';
import type { Business, Campaign } from './types';

export { categories, districts };
export * from './types';

const today = () => new Date().toISOString().slice(0, 10);

/** Ana sayfada ve listelerde yalnızca yayında olan ve bitiş tarihi geçmemiş kampanyalar görünür. */
export const isLive = (c: Campaign) => c.status === 'yayinda' && c.endsAt >= today();

export const getBusiness = (idOrSlug: string) =>
  businesses.find((b) => b.id === idOrSlug || b.slug === idOrSlug);

export const getDistrict = (id: string) => districts.find((d) => d.id === id);
export const getDistrictBySlug = (slug: string) => districts.find((d) => d.slug === slug);
export const getCategory = (id: string) => categories.find((c) => c.id === id);

export type Filter = { districtId?: string; categoryId?: string; query?: string; /** Yalnızca bugün kullanılabilenler. */ bugun?: boolean; /** Müşteri ekranları için: ilçe yayında mı (useBolgeAcik). Verilmezse süzülmez. */ acik?: (districtId: string) => boolean };

const dk = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Kampanya bugün kullanılabilir mi: gün uyuyor ve (saat varsa) bitiş saati geçmemiş. */
export function bugunGecerli(c: Campaign, simdi = new Date()) {
  if (!isLive(c)) return false;
  if (c.gunler && !c.gunler.includes(simdi.getDay())) return false;
  if (c.saat && simdi.getHours() * 60 + simdi.getMinutes() >= dk(c.saat.bit)) return false;
  return true;
}

/** Bugünkü durum yazısı: "Şimdi geçerli", "14:00'te başlıyor", "Bugün geçerli değil"; saat yoksa null. */
export function gecerlilikYazi(c: Campaign, simdi = new Date()): { metin: string; simdi: boolean } | null {
  if (!isLive(c)) return null;
  const gunUyar = !c.gunler || c.gunler.includes(simdi.getDay());
  if (!gunUyar) return { metin: 'Bugün geçerli değil', simdi: false };
  if (!c.saat) return c.gunler ? { metin: 'Bugün geçerli', simdi: true } : null;
  const n = simdi.getHours() * 60 + simdi.getMinutes();
  if (n < dk(c.saat.bas)) return { metin: `Bugün ${c.saat.bas}'te başlıyor`, simdi: false };
  if (n < dk(c.saat.bit)) return { metin: `Şimdi geçerli, ${c.saat.bit}'e kadar`, simdi: true };
  return { metin: 'Bugünkü saati geçti', simdi: false };
}

export type PlusKilidi = { tur: 'ozel' } | { tur: 'erken'; acilis: Date };

/**
 * Kampanya bu kullanıcıya kilitli mi: Plus'a özelse ya da erken erişim süresi bitmediyse ve kullanıcı
 * Plus üyesi değilse kilit döner; kullanabiliyorsa null.
 */
export function plusKilidi(c: Campaign, plusUye: boolean, simdi = new Date()): PlusKilidi | null {
  if (plusUye || !c.plus) return null;
  if (c.plus === 'ozel') return { tur: 'ozel' };
  const acilis = c.herkeseAcilis ? new Date(c.herkeseAcilis) : null;
  return acilis && acilis > simdi ? { tur: 'erken', acilis } : null;
}

/** Erken erişim hâlâ sürüyor mu (Plus üyesine "erken erişim" işareti göstermek için). */
export const erkenErisimSuruyor = (c: Campaign, simdi = new Date()) =>
  c.plus === 'erken' && !!c.herkeseAcilis && new Date(c.herkeseAcilis) > simdi;

/** "bugün 18:00", "yarın 10:00", "22 Aralık 10:00". */
export function anYazi(d: Date, simdi = new Date()) {
  const saat = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const gun = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const fark = Math.round((gun(d) - gun(simdi)) / 86_400_000);
  if (fark === 0) return `bugün ${saat}`;
  if (fark === 1) return `yarın ${saat}`;
  const aylar = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return `${d.getDate()} ${aylar[d.getMonth()]} ${saat}`;
}

const GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** Gün listesinin kısa yazısı: "Hafta içi", "Hafta sonu", "Salı, Perşembe". */
export function gunlerYazi(gunler?: number[]) {
  if (!gunler || gunler.length === 7) return 'Her gün';
  const s = [...gunler].sort().join(',');
  if (s === '1,2,3,4,5') return 'Hafta içi';
  if (s === '0,6') return 'Hafta sonu';
  return [...gunler].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((g) => GUN_ADLARI[g]).join(', ');
}

/** İki nokta arası mesafe (metre, haversine). */
export function mesafeMetre(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "350 m", "1,2 km", "18 km". */
export function mesafeYaz(m: number) {
  if (m < 1000) return `${Math.max(50, Math.round(m / 50) * 50)} m`;
  if (m < 10000) return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
  return `${Math.round(m / 1000)} km`;
}

const norm = (s: string | undefined) => (s ?? '').toLocaleLowerCase('tr');

/** İşletme adı, açıklaması ve kategori adında arar. */
const businessHas = (b: Business, q: string) =>
  norm(b.name).includes(q) || norm(b.description).includes(q) || norm(getCategory(b.categoryId)?.name).includes(q);

const matches = (b: Business, f: Filter) =>
  b.status === 'onayli' &&
  (!f.acik || f.acik(b.districtId)) &&
  (!f.districtId || b.districtId === f.districtId) &&
  (!f.categoryId || b.categoryId === f.categoryId);

export type CampaignWithBusiness = Campaign & { business: Business };

export function listCampaigns(f: Filter = {}): CampaignWithBusiness[] {
  const q = norm(f.query?.trim());
  return campaigns
    .filter(isLive)
    .map((c) => ({ ...c, business: getBusiness(c.businessId)! }))
    .filter((c) => c.business && matches(c.business, f))
    .filter((c) => !q || norm(c.title).includes(q) || norm(c.description).includes(q) || businessHas(c.business, q))
    .filter((c) => !f.bugun || bugunGecerli(c))
    .sort((a, b) => a.endsAt.localeCompare(b.endsAt));
}

/** Öne çıkan (Premium) kampanyalar ana sayfanın üst şeridinde gösterilir. */
export const listFeatured = (f: Filter = {}) => listCampaigns(f).filter((c) => c.featured);

/** Sıra veri dosyasındaki gibi: önce popüler Amasya mekanları, sonra örnek üye iş yerleri. */
export function listBusinesses(f: Filter = {}) {
  const q = norm(f.query?.trim());
  return businesses
    .filter((b) => matches(b, f) && (!q || businessHas(b, q)))
    .map((b) => ({ ...b, liveCampaigns: campaigns.filter((c) => c.businessId === b.id && (f.bugun ? bugunGecerli(c) : isLive(c))) }))
    .filter((b) => !f.bugun || b.liveCampaigns.length > 0);
}

/** Tek kampanya (işletmesiyle); yayında değilse de döner, ekran durumunu kendisi gösterir. */
export function getCampaign(id: string): CampaignWithBusiness | undefined {
  const c = campaigns.find((x) => x.id === id);
  const business = c ? getBusiness(c.businessId) : undefined;
  return c && business ? { ...c, business } : undefined;
}

export const campaignsForStaticParams = () => campaigns.filter(isLive).map((c) => c.id);

export const campaignsOfBusiness = (businessId: string, onlyLive = true) =>
  campaigns.filter((c) => c.businessId === businessId && (!onlyLive || isLive(c)));

export const businessesOfOwner = (ownerId: string) => businesses.filter((b) => b.ownerId === ownerId);

/** Kampanyanın bitişine kalan gün; rozet ("Son 2 gün") için. */
export function daysLeft(c: Campaign) {
  const ms = Date.parse(c.endsAt) - Date.parse(today());
  return Math.round(ms / 86400000);
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return `${d} ${months[m - 1]} ${y}`;
}

export const businessesForStaticParams = () => businesses.filter((b) => b.status === 'onayli').map((b) => b.slug);
