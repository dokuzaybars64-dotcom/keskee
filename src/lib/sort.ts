/** Kampanya listesi sıralaması (yalnızca görünüm; veri sırası değişmez). */
import type { CampaignWithBusiness } from '@/data';

export const sortOptions = [
  { id: 'bitis', name: 'Bitişi yakın' },
  { id: 'yeni', name: 'En yeni' },
  { id: 'ad', name: 'A’dan Z’ye' },
] as const;

export type SortId = (typeof sortOptions)[number]['id'];

export function sortCampaigns(items: CampaignWithBusiness[], sort?: string) {
  if (sort === 'yeni') return [...items].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  if (sort === 'ad') return [...items].sort((a, b) => a.title.localeCompare(b.title, 'tr'));
  return items;
}
