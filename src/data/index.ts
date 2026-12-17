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

export type Filter = { districtId?: string; categoryId?: string; query?: string };

const norm = (s: string | undefined) => (s ?? '').toLocaleLowerCase('tr');

/** İşletme adı, açıklaması ve kategori adında arar. */
const businessHas = (b: Business, q: string) =>
  norm(b.name).includes(q) || norm(b.description).includes(q) || norm(getCategory(b.categoryId)?.name).includes(q);

const matches = (b: Business, f: Filter) =>
  b.status === 'onayli' &&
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
    .sort((a, b) => a.endsAt.localeCompare(b.endsAt));
}

/** Öne çıkan (Premium) kampanyalar ana sayfanın üst şeridinde gösterilir. */
export const listFeatured = (f: Filter = {}) => listCampaigns(f).filter((c) => c.featured);

/** Sıra veri dosyasındaki gibi: önce popüler Amasya mekanları, sonra örnek üye iş yerleri. */
export function listBusinesses(f: Filter = {}) {
  const q = norm(f.query?.trim());
  return businesses
    .filter((b) => matches(b, f) && (!q || businessHas(b, q)))
    .map((b) => ({ ...b, liveCampaigns: campaigns.filter((c) => c.businessId === b.id && isLive(c)) }));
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
