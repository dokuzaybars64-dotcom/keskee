/**
 * ÜYE İŞ YERİ BAŞVURULARI (GEÇİCİ). Sunucu bağlanana kadar başvurular ve yüklenen
 * vergi levhaları yalnızca telefonda, uygulama açıkken tutulur. Yönetici onaylar ya da reddeder;
 * iş yeri hesabının durumu buradan okunur.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import { businessesOfOwner, type Business } from '@/data';
import { useAuth } from '@/lib/auth';

/** Yüklenen vergi levhası: fotoğraf ya da PDF (telefondaki dosyanın adresi). */
export type BelgeDosyasi = { uri: string; name: string; kind: 'image' | 'pdf' };

export type BasvuruDurumu = 'beklemede' | 'onayli' | 'reddedildi';

export type Basvuru = {
  id: string;
  /** Başvuruyu yapan iş yeri hesabının kullanıcı kimliği. */
  ownerId: string;
  businessName: string;
  categoryId: string;
  districtId: string;
  taxNo: string;
  phone: string;
  email: string;
  document?: BelgeDosyasi;
  status: BasvuruDurumu;
  rejectReason?: string;
  createdAt: string; // YYYY-MM-DD
  /** Örnek değer: işletmeyi favorilerine ekleyen müşteri sayısı. */
  favoriteCount: number;
};

export const durumEtiketi: Record<BasvuruDurumu, { label: string; tone: 'warning' | 'success' | 'danger' }> = {
  beklemede: { label: 'Onay bekliyor', tone: 'warning' },
  onayli: { label: 'Onaylandı', tone: 'success' },
  reddedildi: { label: 'Reddedildi', tone: 'danger' },
};

const ornekBasvurular: Basvuru[] = [
  {
    id: 'bsv-demo',
    ownerId: 'u-isyeri',
    businessName: 'Yeşilırmak Kafe',
    categoryId: 'kafe',
    districtId: 'd1',
    taxNo: '1234567890',
    phone: '03582120000',
    email: 'isyeri@ornek.com',
    status: 'onayli',
    createdAt: '2026-11-02',
    favoriteCount: 48,
  },
  {
    id: 'bsv-1',
    ownerId: 'u-bsv-1',
    businessName: 'Lale Pastanesi',
    categoryId: 'pastane',
    districtId: 'd2',
    taxNo: '4567891230',
    phone: '03585130000',
    email: 'lale@ornek.com',
    status: 'beklemede',
    createdAt: '2026-12-14',
    favoriteCount: 0,
  },
  {
    id: 'bsv-2',
    ownerId: 'u-bsv-2',
    businessName: 'Harşena Kahve Evi',
    categoryId: 'kahveci',
    districtId: 'd1',
    taxNo: '7891234560',
    phone: '03582180000',
    email: 'harsena@ornek.com',
    status: 'beklemede',
    createdAt: '2026-12-15',
    favoriteCount: 0,
  },
];

type Yeni = Omit<Basvuru, 'id' | 'ownerId' | 'status' | 'createdAt' | 'favoriteCount' | 'rejectReason'>;

type Ctx = {
  basvurular: Basvuru[];
  /** Yeni başvuru ekler ve oluşan başvuruyu döndürür. */
  ekle: (b: Yeni) => Basvuru;
  onayla: (id: string) => void;
  reddet: (id: string, neden: string) => void;
  /** Reddedilen başvuruya yeni levha yükleyip yeniden incelemeye gönderir. */
  yenidenGonder: (id: string, belge: BelgeDosyasi) => void;
};

const BasvuruContext = createContext<Ctx | null>(null);

const bugun = () => new Date().toISOString().slice(0, 10);

export function BasvuruProvider({ children }: { children: ReactNode }) {
  const [basvurular, setBasvurular] = useState<Basvuru[]>(ornekBasvurular);

  const guncelle = (id: string, p: Partial<Basvuru>) =>
    setBasvurular((l) => l.map((b) => (b.id === id ? { ...b, ...p } : b)));

  const ekle = (y: Yeni) => {
    const id = `bsv-${Date.now()}`;
    const b: Basvuru = { ...y, id, ownerId: `u-${id}`, status: 'beklemede', createdAt: bugun(), favoriteCount: 0 };
    setBasvurular((l) => [b, ...l]);
    return b;
  };

  return (
    <BasvuruContext.Provider
      value={{
        basvurular,
        ekle,
        onayla: (id) => guncelle(id, { status: 'onayli', rejectReason: undefined }),
        reddet: (id, neden) => guncelle(id, { status: 'reddedildi', rejectReason: neden }),
        yenidenGonder: (id, belge) => guncelle(id, { document: belge, status: 'beklemede', rejectReason: undefined }),
      }}>
      {children}
    </BasvuruContext.Provider>
  );
}

export function useBasvurular() {
  const ctx = useContext(BasvuruContext);
  if (!ctx) throw new Error('useBasvurular, BasvuruProvider içinde kullanılmalı');
  return ctx;
}

/** Giriş yapmış iş yeri hesabının başvurusu, işletmesi ve onay durumu. */
export function useIsletmeHesabi(): {
  basvuru?: Basvuru;
  business?: Business;
  durum: BasvuruDurumu;
  ad: string;
} {
  const { user } = useAuth();
  const { basvurular } = useBasvurular();
  const basvuru = user ? basvurular.find((b) => b.ownerId === user.id) : undefined;
  const business = user ? businessesOfOwner(user.id)[0] : undefined;
  return {
    basvuru,
    business,
    durum: basvuru?.status ?? 'onayli',
    ad: basvuru?.businessName ?? business?.name ?? user?.name ?? '',
  };
}
