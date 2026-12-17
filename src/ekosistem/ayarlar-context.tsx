/**
 * Ayarların uygulama içindeki tek kaynağı. Yönetici panelinden yapılan her değişiklik burada
 * tutulur ve depoya yazılır; uygulama açılışında depodan okunur.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { getBusiness, getDistrict } from '@/data';
import { uygulamaBolgesi } from '@/data/turkiye';
import { birlestir, bolgeYayinda, varsayilanAyarlar, varsayilanIsletmeAyari, type Ayarlar, type IsletmeAyari } from './ayarlar';
import { ANAHTAR, depo } from './depo';

type Ctx = {
  ayarlar: Ayarlar;
  /** Depodan okuma bitti mi. */
  hazir: boolean;
  /** Ayarların bir kısmını değiştirir ve kaydeder. */
  guncelle: (f: (a: Ayarlar) => Ayarlar) => void;
  /** İşletmenin ayarı (kayıt yoksa varsayılan). */
  isletmeAyari: (businessId: string) => IsletmeAyari;
  isletmeGuncelle: (businessId: string, p: Partial<IsletmeAyari>) => void;
  /** Tüm ayarları varsayılana döndürür. */
  sifirla: () => void;
};

const AyarlarContext = createContext<Ctx | null>(null);

export function AyarlarProvider({ children }: { children: ReactNode }) {
  const [ayarlar, setAyarlar] = useState<Ayarlar>(varsayilanAyarlar);
  const [hazir, setHazir] = useState(false);
  const ilkYukleme = useRef(true);

  useEffect(() => {
    depo.oku<Partial<Ayarlar>>(ANAHTAR.ayarlar).then((k) => {
      if (k) setAyarlar(birlestir(k));
      setHazir(true);
    });
  }, []);

  // Değişince kaydet (açılıştaki okumadan önce varsayılanı yazma).
  useEffect(() => {
    if (!hazir) return;
    if (ilkYukleme.current) {
      ilkYukleme.current = false;
      return;
    }
    depo.yaz(ANAHTAR.ayarlar, ayarlar);
  }, [ayarlar, hazir]);

  const guncelle = useCallback((f: (a: Ayarlar) => Ayarlar) => setAyarlar((a) => f(a)), []);

  const isletmeAyari = useCallback(
    (id: string) => ayarlar.isletmeler[id] ?? varsayilanIsletmeAyari(getBusiness(id), ayarlar),
    [ayarlar],
  );

  const isletmeGuncelle = useCallback(
    (id: string, p: Partial<IsletmeAyari>) =>
      setAyarlar((a) => ({
        ...a,
        isletmeler: { ...a.isletmeler, [id]: { ...(a.isletmeler[id] ?? varsayilanIsletmeAyari(getBusiness(id), a)), ...p } },
      })),
    [],
  );

  const value = useMemo(
    () => ({ ayarlar, hazir, guncelle, isletmeAyari, isletmeGuncelle, sifirla: () => setAyarlar(varsayilanAyarlar) }),
    [ayarlar, hazir, guncelle, isletmeAyari, isletmeGuncelle],
  );

  return <AyarlarContext.Provider value={value}>{children}</AyarlarContext.Provider>;
}

/** Uygulamadaki ilçe kimliği (d1…d7) müşterilere açık bir bölgede mi. */
export function useBolgeAcik() {
  const { yayin } = useAyarlar().ayarlar;
  return useCallback(
    (districtId: string) => {
      const b = uygulamaBolgesi(getDistrict(districtId)?.slug);
      return !b.ilId || bolgeYayinda({ yayin }, b.ilId, b.ilceId);
    },
    [yayin],
  );
}

export function useAyarlar() {
  const ctx = useContext(AyarlarContext);
  if (!ctx) throw new Error('useAyarlar, AyarlarProvider içinde kullanılmalı');
  return ctx;
}
