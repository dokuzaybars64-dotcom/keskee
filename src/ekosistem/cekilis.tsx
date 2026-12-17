/**
 * ÇEKİLİŞ BİLETLERİ VE SONUÇLARI (GEÇİCİ). Çekilişin kendisi (ad, ödül, tarih, MPİ izni) yönetici
 * ayarlarındadır; burada kim kaç bilet aldı, koşulları kim kabul etti ve kazananlar tutulur.
 * Sunucu bağlanana kadar telefonda saklanır, yani yalnızca bu telefondaki hesaplar katılır.
 * Uygulamadaki "kazananı çek" önizlemedir; gerçek çekilişin usulü MPİ izninde yazar.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { biletSatisiAcik, cekilisGorunur, type Cekilis } from './ayarlar';
import { useAyarlar } from './ayarlar-context';
import { useCuzdan, type KazanimSonucu } from './cuzdan';
import { ANAHTAR, depo } from './depo';

export type Bilet = { ad: string; adet: number };
export type Kazanan = { userId: string; ad: string };

type Kayit = {
  /** Çekiliş kimliği → kullanıcı kimliği → bilet. */
  biletler: Record<string, Record<string, Bilet>>;
  sonuclar: Record<string, { kazananlar: Kazanan[]; tarih: string }>;
  /** 18 yaş ve katılım koşullarını onaylayan kullanıcılar. */
  onaylar: string[];
};

const bos = (): Kayit => ({ biletler: {}, sonuclar: {}, onaylar: [] });

type Ctx = {
  kayit: Kayit;
  biletim: (cekilisId: string, userId?: string) => number;
  toplam: (cekilisId: string) => { bilet: number; kisi: number };
  onayladi: (userId?: string) => boolean;
  onayla: (userId: string) => void;
  biletAl: (c: Cekilis, userId: string, ad: string) => KazanimSonucu;
  /** Ağırlıklı (bilet sayısına göre), tekrarsız kazanan seçer ve çekilişi "bitti" yapar. */
  cek: (c: Cekilis) => { kazananlar: Kazanan[] } | { hata: string };
  /** Çekilişi iptal eder, alınan biletlerin coin'ini iade eder. */
  iptal: (c: Cekilis) => number;
};

const CekilisContext = createContext<Ctx | null>(null);

export function CekilisProvider({ children }: { children: ReactNode }) {
  const { ayarlar, guncelle } = useAyarlar();
  const { harca, coinEkle } = useCuzdan();
  const [kayit, setKayit] = useState<Kayit>(bos);
  const [hazir, setHazir] = useState(false);
  const ilk = useRef(true);
  const anlik = useRef(kayit);

  useEffect(() => {
    depo.oku<Kayit>(ANAHTAR.cekilis).then((k) => {
      if (k) {
        anlik.current = { ...bos(), ...k };
        setKayit(anlik.current);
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
    depo.yaz(ANAHTAR.cekilis, kayit);
  }, [kayit, hazir]);

  const yaz = useCallback((f: (k: Kayit) => Kayit) => {
    anlik.current = f(anlik.current);
    setKayit(anlik.current);
  }, []);

  const durumYaz = useCallback(
    (id: string, durum: Cekilis['durum']) => guncelle((a) => ({ ...a, cekilis: { ...a.cekilis, liste: a.cekilis.liste.map((x) => (x.id === id ? { ...x, durum } : x)) } })),
    [guncelle],
  );

  const value = useMemo<Ctx>(
    () => ({
      kayit,
      biletim: (cid, uid) => (uid ? (kayit.biletler[cid]?.[uid]?.adet ?? 0) : 0),
      toplam: (cid) => {
        const l = Object.values(kayit.biletler[cid] ?? {});
        return { bilet: l.reduce((t, b) => t + b.adet, 0), kisi: l.filter((b) => b.adet > 0).length };
      },
      onayladi: (uid) => !!uid && kayit.onaylar.includes(uid),
      onayla: (uid) => yaz((k) => (k.onaylar.includes(uid) ? k : { ...k, onaylar: [...k.onaylar, uid] })),
      biletAl: (c, uid, ad) => {
        // İzin ve genel anahtar burada da denetlenir: ekran açık kalsa bile izinsiz bilet satılmasın.
        if (!cekilisGorunur(ayarlar, c) || !biletSatisiAcik(c)) return { hata: 'Bu çekilişin bilet satışı açık değil.' };
        if (!anlik.current.onaylar.includes(uid)) return { hata: 'Önce katılım koşullarını onayla.' };
        const mevcut = anlik.current.biletler[c.id]?.[uid]?.adet ?? 0;
        if (mevcut >= c.kisiBasiEnFazla) return { hata: `Bu çekilişte en fazla ${c.kisiBasiEnFazla} bilet alınabilir.` };
        const r = harca(uid, c.biletBedeli, `Çekiliş bileti: ${c.ad}`, 'cekilis');
        if ('hata' in r) return r;
        yaz((k) => ({ ...k, biletler: { ...k.biletler, [c.id]: { ...k.biletler[c.id], [uid]: { ad, adet: mevcut + 1 } } } }));
        return r;
      },
      cek: (c) => {
        if (c.durum !== 'yayinda') return { hata: 'Yalnızca yayındaki çekiliş çekilebilir.' };
        const havuz = Object.entries(anlik.current.biletler[c.id] ?? {})
          .filter(([, b]) => b.adet > 0)
          .map(([userId, b]) => ({ userId, ad: b.ad, adet: b.adet }));
        if (havuz.length === 0) return { hata: 'Hiç bilet alınmamış.' };
        const kazananlar: Kazanan[] = [];
        while (kazananlar.length < c.kazananSayisi && havuz.length > 0) {
          const toplam = havuz.reduce((t, x) => t + x.adet, 0);
          let r = Math.random() * toplam;
          const i = havuz.findIndex((x) => (r -= x.adet) < 0);
          const [k] = havuz.splice(i < 0 ? havuz.length - 1 : i, 1);
          kazananlar.push({ userId: k.userId, ad: k.ad });
        }
        yaz((k) => ({ ...k, sonuclar: { ...k.sonuclar, [c.id]: { kazananlar, tarih: new Date().toISOString() } } }));
        durumYaz(c.id, 'bitti');
        return { kazananlar };
      },
      iptal: (c) => {
        let iade = 0;
        for (const [uid, b] of Object.entries(anlik.current.biletler[c.id] ?? {})) {
          if (b.adet <= 0) continue;
          coinEkle(uid, b.adet * c.biletBedeli, `Çekiliş iptal edildi, bilet iadesi: ${c.ad}`, 'cekilis');
          iade += b.adet;
        }
        yaz((k) => ({ ...k, biletler: { ...k.biletler, [c.id]: {} } }));
        durumYaz(c.id, 'iptal');
        return iade;
      },
    }),
    [kayit, ayarlar, harca, coinEkle, yaz, durumYaz],
  );

  return <CekilisContext.Provider value={value}>{children}</CekilisContext.Provider>;
}

export function useCekilis() {
  const ctx = useContext(CekilisContext);
  if (!ctx) throw new Error('useCekilis, CekilisProvider içinde kullanılmalı');
  return ctx;
}

/** Kazanan adını gizler: "Ayşe Demir" → "Ay*** D.", "ayse" → "ay***". */
export function adGizle(ad: string) {
  const [ilk, ...son] = ad.trim().split(/\s+/);
  const bas = `${(ilk ?? '').slice(0, 2)}***`;
  return son.length ? `${bas} ${son[son.length - 1][0]?.toLocaleUpperCase('tr')}.` : bas;
}
