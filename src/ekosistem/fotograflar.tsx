/**
 * İŞLETMENİN KENDİ FOTOĞRAFLARI (GEÇİCİ). Bugünkü mekan görselleri Google Haritalar'dan ve yalnızca
 * demo içindir. Yayında yalnızca işletmenin yüklediği ve yöneticinin onayladığı fotoğraflar görünür.
 * Kurallar: en az 1200 px (uzun kenar), işletme başına en fazla 12 fotoğraf (reddedilenler sayılmaz),
 * kapak seçilebilir, sıra değiştirilebilir. Sunucu bağlanana kadar fotoğraflar bu telefonda kalır
 * (yönetici aynı telefonda onaylar); Supabase gelince dosyalar depoya yüklenecek.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Business } from '@/data';
import { useAyarlar } from './ayarlar-context';
import { ANAHTAR, depo } from './depo';

export type FotoDurumu = 'bekliyor' | 'onayli' | 'reddedildi';

export type MekanFotosu = {
  id: string;
  businessId: string;
  uri: string;
  genislik: number;
  yukseklik: number;
  durum: FotoDurumu;
  kapak: boolean;
  sira: number;
  redNedeni?: string;
  yuklendi: string;
  sonuclandi?: string;
};

export const fotoDurumu: Record<FotoDurumu, { label: string; tone: 'warning' | 'success' | 'danger' }> = {
  bekliyor: { label: 'Onay bekliyor', tone: 'warning' },
  onayli: { label: 'Yayında', tone: 'success' },
  reddedildi: { label: 'Reddedildi', tone: 'danger' },
};

export const EN_AZ_PIKSEL = 1200;
export const EN_FAZLA_FOTO = 12;

type Ctx = {
  fotolar: MekanFotosu[];
  /** İşletmenin fotoğrafları (sırayla, kapak başta). */
  isletmeninki: (businessId: string) => MekanFotosu[];
  ekle: (businessId: string, f: { uri: string; width: number; height: number }) => { hata: string } | { foto: MekanFotosu };
  sil: (id: string) => void;
  kapakYap: (id: string) => void;
  tasi: (id: string, yon: -1 | 1) => void;
  onayla: (id: string) => void;
  reddet: (id: string, neden: string) => void;
};

const FotoContext = createContext<Ctx | null>(null);

const sirala = (l: MekanFotosu[]) => [...l].sort((a, b) => Number(b.kapak) - Number(a.kapak) || a.sira - b.sira);

export function FotoProvider({ children }: { children: ReactNode }) {
  const [fotolar, setFotolar] = useState<MekanFotosu[]>([]);
  const [hazir, setHazir] = useState(false);
  const ilk = useRef(true);
  const anlik = useRef(fotolar);

  useEffect(() => {
    depo.oku<MekanFotosu[]>(ANAHTAR.fotograflar).then((k) => {
      if (k) {
        anlik.current = k;
        setFotolar(k);
      }
      setHazir(true);
    });
  }, []);

  useEffect(() => {
    if (!hazir) return;
    if (ilk.current) {
      ilk.current = false;
      return;
    }
    depo.yaz(ANAHTAR.fotograflar, fotolar);
  }, [fotolar, hazir]);

  const yaz = useCallback((f: (l: MekanFotosu[]) => MekanFotosu[]) => {
    anlik.current = f(anlik.current);
    setFotolar(anlik.current);
  }, []);

  const value = useMemo<Ctx>(() => {
    const isletmeninki = (bid: string) => sirala(fotolar.filter((x) => x.businessId === bid));
    return {
      fotolar,
      isletmeninki,
      ekle: (bid, f) => {
        if (Math.max(f.width, f.height) < EN_AZ_PIKSEL) return { hata: `Fotoğraf küçük (${Math.max(f.width, f.height)} px). Uzun kenarı en az ${EN_AZ_PIKSEL} px olmalı.` };
        const mevcut = anlik.current.filter((x) => x.businessId === bid && x.durum !== 'reddedildi');
        if (mevcut.length >= EN_FAZLA_FOTO) return { hata: `En fazla ${EN_FAZLA_FOTO} fotoğraf yüklenebilir. Yeni eklemek için birini silin.` };
        const foto: MekanFotosu = {
          id: `ft-${Date.now()}`,
          businessId: bid,
          uri: f.uri,
          genislik: f.width,
          yukseklik: f.height,
          durum: 'bekliyor',
          // İlk fotoğraf kendiliğinden kapak olur.
          kapak: mevcut.length === 0,
          sira: Math.max(0, ...mevcut.map((x) => x.sira + 1)),
          yuklendi: new Date().toISOString(),
        };
        yaz((l) => [...l, foto]);
        return { foto };
      },
      sil: (id) =>
        yaz((l) => {
          const silinen = l.find((x) => x.id === id);
          const kalan = l.filter((x) => x.id !== id);
          // Kapak silindiyse sıradaki fotoğraf kapak olsun.
          if (!silinen?.kapak) return kalan;
          const sonraki = sirala(kalan.filter((x) => x.businessId === silinen.businessId && x.durum !== 'reddedildi'))[0];
          return kalan.map((x) => (x.id === sonraki?.id ? { ...x, kapak: true } : x));
        }),
      kapakYap: (id) =>
        yaz((l) => {
          const f = l.find((x) => x.id === id);
          return f ? l.map((x) => (x.businessId === f.businessId ? { ...x, kapak: x.id === id } : x)) : l;
        }),
      tasi: (id, yon) =>
        yaz((l) => {
          const f = l.find((x) => x.id === id);
          if (!f) return l;
          const liste = sirala(l.filter((x) => x.businessId === f.businessId && !x.kapak));
          const i = liste.findIndex((x) => x.id === id);
          const j = i + yon;
          if (i < 0 || j < 0 || j >= liste.length) return l;
          const [a, b] = [liste[i], liste[j]];
          return l.map((x) => (x.id === a.id ? { ...x, sira: b.sira } : x.id === b.id ? { ...x, sira: a.sira } : x));
        }),
      onayla: (id) => yaz((l) => l.map((x) => (x.id === id ? { ...x, durum: 'onayli', redNedeni: undefined, sonuclandi: new Date().toISOString() } : x))),
      reddet: (id, neden) =>
        yaz((l) => l.map((x) => (x.id === id ? { ...x, durum: 'reddedildi', kapak: false, redNedeni: neden, sonuclandi: new Date().toISOString() } : x))),
    };
  }, [fotolar, yaz]);

  return <FotoContext.Provider value={value}>{children}</FotoContext.Provider>;
}

export function useFotograflar() {
  const ctx = useContext(FotoContext);
  if (!ctx) throw new Error('useFotograflar, FotoProvider içinde kullanılmalı');
  return ctx;
}

/** Yayındaki (onaylı) fotoğraflar, kapak başta. */
export function useMekanGalerisi(b: Pick<Business, 'id'> | undefined) {
  const { isletmeninki } = useFotograflar();
  return b ? isletmeninki(b.id).filter((x) => x.durum === 'onayli') : [];
}

/**
 * Kartlarda ve sayfalarda gösterilecek görsel: onaylı kapak (yoksa ilk onaylı fotoğraf); hiç yoksa
 * demo görseli (yönetici "demo görselleri göster"i kapatmadıysa); o da yoksa yer tutucu.
 */
export function useMekanGorseli(b: Pick<Business, 'id' | 'photo'>): number | string | undefined {
  const { ayarlar } = useAyarlar();
  const galeri = useMekanGalerisi(b);
  return galeri[0]?.uri ?? (ayarlar.fotograf.demoGorseller ? b.photo : undefined);
}
