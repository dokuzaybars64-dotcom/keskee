/**
 * İŞ YERLERİNİN OLUŞTURDUĞU KAMPANYALAR (GEÇİCİ). Sunucu bağlanana kadar yalnızca telefonda,
 * uygulama açıkken tutulur. Onaylı iş yerinin kampanyası yönetici onayına gider; onay bekleyen
 * iş yeri yalnızca taslak kaydeder. Bildirim, kampanya onaylanıp yayına girince bir kez gönderilir.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CampaignType } from '@/data';

export type TalepDurumu = 'taslak' | 'onay-bekliyor' | 'yayinda' | 'reddedildi';

export type KampanyaTalebi = {
  id: string;
  ownerId: string;
  isletmeAdi: string;
  businessId?: string;
  businessSlug?: string;
  districtId?: string;
  title: string;
  description: string;
  type: CampaignType;
  value?: number;
  startsAt: string;
  endsAt: string;
  conditions?: string;
  /** keskee Plus: yalnızca Plus üyeleri ya da Plus üyelerine önce (yayına girince açılış saati hesaplanır). */
  plus?: 'ozel' | 'erken';
  status: TalepDurumu;
  /** İş yeri "Müşterilere bildirim gönder"i açık bıraktı mı (yalnızca Plus/Pro). */
  bildirim: boolean;
  /** Bildirim gönderildiyse zamanı; aynı kampanya için ikinci kez gönderilmez. */
  bildirimGonderildi?: string;
  rejectReason?: string;
  createdAt: string;
};

export const talepDurumu: Record<TalepDurumu, { label: string; tone: 'success' | 'warning' | 'info' | 'danger' }> = {
  taslak: { label: 'Taslak', tone: 'info' },
  'onay-bekliyor': { label: 'Onay bekliyor', tone: 'warning' },
  yayinda: { label: 'Yayında', tone: 'success' },
  reddedildi: { label: 'Reddedildi', tone: 'danger' },
};

type Yeni = Omit<KampanyaTalebi, 'id' | 'createdAt' | 'bildirimGonderildi' | 'rejectReason'>;

type Ctx = {
  talepler: KampanyaTalebi[];
  ekle: (t: Yeni) => KampanyaTalebi;
  onayla: (id: string) => void;
  reddet: (id: string, neden: string) => void;
  bildirimGonderildi: (id: string) => void;
};

const TalepContext = createContext<Ctx | null>(null);

export function KampanyaTalepProvider({ children }: { children: ReactNode }) {
  const [talepler, setTalepler] = useState<KampanyaTalebi[]>([]);
  const guncelle = (id: string, p: Partial<KampanyaTalebi>) => setTalepler((l) => l.map((t) => (t.id === id ? { ...t, ...p } : t)));

  const ekle = (y: Yeni) => {
    const t: KampanyaTalebi = { ...y, id: `kmp-${Date.now()}`, createdAt: new Date().toISOString() };
    setTalepler((l) => [t, ...l]);
    return t;
  };

  return (
    <TalepContext.Provider
      value={{
        talepler,
        ekle,
        onayla: (id) => guncelle(id, { status: 'yayinda', rejectReason: undefined }),
        reddet: (id, neden) => guncelle(id, { status: 'reddedildi', rejectReason: neden }),
        bildirimGonderildi: (id) => guncelle(id, { bildirimGonderildi: new Date().toISOString() }),
      }}>
      {children}
    </TalepContext.Provider>
  );
}

export function useKampanyaTalepleri() {
  const ctx = useContext(TalepContext);
  if (!ctx) throw new Error('useKampanyaTalepleri, KampanyaTalepProvider içinde kullanılmalı');
  return ctx;
}
