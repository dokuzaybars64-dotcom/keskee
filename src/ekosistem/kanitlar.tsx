/**
 * ONAYLI KAZANIMLAR (GEÇİCİ). Google Haritalar yorumu / fotoğrafı ve Instagram hikayesi uygulama
 * dışında yapıldığı için otomatik doğrulanamaz. Kullanıcı ekran görüntüsü gönderir, yönetici
 * bakıp onaylar; coin yalnızca onayda verilir. Kötüye kullanıma karşı:
 *  - Google Haritalar: işletme başına bir kez (Google zaten kişi başına tek yorum tutar),
 *    haftada en fazla `haritaHaftalik` gönderi.
 *  - Instagram: haftada en fazla `instagramHaftalik` hikaye.
 *  - Reddedilen gönderi sınıra sayılmaz; bekleyen ve onaylanan sayılır.
 * Sunucu bağlanana kadar gönderiler telefonda saklanır (yönetici aynı telefonda görür).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { getBusiness } from '@/data';
import { useAyarlar } from './ayarlar-context';
import { useCuzdan, type Bolge, type KazanimSonucu } from './cuzdan';
import { ANAHTAR, depo } from './depo';

export type KanitTuru = 'harita' | 'instagram';
export type KanitDurumu = 'bekliyor' | 'onayli' | 'reddedildi';

export type Kanit = {
  id: string;
  tur: KanitTuru;
  userId: string;
  userName: string;
  /** Google Haritalar: yorum yapılan işletme. */
  businessId?: string;
  /** Google Haritalar: kullanıcı yoruma fotoğraf da eklediğini söyledi. */
  foto?: boolean;
  /** Yorumun ya da hikayenin bağlantısı (isteğe bağlı). */
  link?: string;
  /** Ekran görüntüsünün adresi (telefondaki dosya). */
  gorsel: string;
  not?: string;
  bolge?: Bolge;
  durum: KanitDurumu;
  /** Onaylanınca verilen coin. */
  miktar?: number;
  redNedeni?: string;
  olusturuldu: string;
  sonuclandi?: string;
};

export const kanitTuruAdi: Record<KanitTuru, string> = { harita: 'Google Haritalar yorumu', instagram: 'Instagram hikayesi' };

export const kanitDurumu: Record<KanitDurumu, { label: string; tone: 'success' | 'warning' | 'danger' }> = {
  bekliyor: { label: 'Onay bekliyor', tone: 'warning' },
  onayli: { label: 'Onaylandı', tone: 'success' },
  reddedildi: { label: 'Reddedildi', tone: 'danger' },
};

type Yeni = Pick<Kanit, 'tur' | 'userId' | 'userName' | 'businessId' | 'foto' | 'link' | 'gorsel' | 'not' | 'bolge'>;

type Ctx = {
  kanitlar: Kanit[];
  /** Kullanıcının gönderebilir olup olmadığı (sınır dolduysa nedeni). */
  gonderebilirMi: (userId: string, tur: KanitTuru, businessId?: string) => { ok: true; kalan: number } | { ok: false; neden: string };
  gonder: (y: Yeni) => { kanit: Kanit } | { hata: string };
  /** Onaylar ve coin verir. `foto` yönetici tarafından fotoğraf ödülünü kapatmak için değiştirilebilir. */
  onayla: (id: string, opts?: { foto?: boolean }) => KazanimSonucu;
  reddet: (id: string, neden: string) => void;
};

const KanitContext = createContext<Ctx | null>(null);

const HAFTA = 7 * 86_400_000;

export function KanitProvider({ children }: { children: ReactNode }) {
  const { ayarlar } = useAyarlar();
  const { kazan } = useCuzdan();
  const [kanitlar, setKanitlar] = useState<Kanit[]>([]);
  const [hazir, setHazir] = useState(false);
  const ilk = useRef(true);
  const anlik = useRef(kanitlar);

  useEffect(() => {
    depo.oku<Kanit[]>(ANAHTAR.kanitlar).then((k) => {
      if (k) {
        anlik.current = k;
        setKanitlar(k);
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
    depo.yaz(ANAHTAR.kanitlar, kanitlar);
  }, [kanitlar, hazir]);

  const yaz = useCallback((f: (l: Kanit[]) => Kanit[]) => {
    anlik.current = f(anlik.current);
    setKanitlar(anlik.current);
  }, []);

  const gonderebilirMi = useCallback<Ctx['gonderebilirMi']>(
    (userId, tur, businessId) => {
      const k = ayarlar.kazanim;
      const sayilan = anlik.current.filter((x) => x.userId === userId && x.tur === tur && x.durum !== 'reddedildi');
      const limit = tur === 'harita' ? k.haritaHaftalik : k.instagramHaftalik;
      const odul = tur === 'harita' ? k.yorum : k.instagramHikaye;
      if (odul <= 0 || limit <= 0) return { ok: false, neden: 'Bu kazanım şu an kapalı.' };
      if (tur === 'harita' && businessId && sayilan.some((x) => x.businessId === businessId))
        return { ok: false, neden: 'Bu işletmenin yorumu için daha önce gönderdin. Her işletmeden bir kez kazanılır.' };
      const buHafta = sayilan.filter((x) => Date.now() - Date.parse(x.olusturuldu) < HAFTA).length;
      if (buHafta >= limit) {
        const enEski = sayilan.map((x) => Date.parse(x.olusturuldu)).filter((t) => Date.now() - t < HAFTA).sort()[0];
        const gun = Math.max(1, Math.ceil((enEski + HAFTA - Date.now()) / 86_400_000));
        return { ok: false, neden: `Haftalık sınır doldu (${limit}). ${gun} gün sonra yeniden gönderebilirsin.` };
      }
      return { ok: true, kalan: limit - buHafta };
    },
    [ayarlar],
  );

  const value = useMemo<Ctx>(
    () => ({
      kanitlar,
      gonderebilirMi,
      gonder: (y) => {
        if (!y.gorsel) return { hata: 'Ekran görüntüsünü ekle.' };
        if (y.tur === 'harita' && !y.businessId) return { hata: 'Yorum yaptığın işletmeyi seç.' };
        const durum = gonderebilirMi(y.userId, y.tur, y.businessId);
        if (!durum.ok) return { hata: durum.neden };
        const kanit: Kanit = { ...y, id: `knt-${Date.now()}`, durum: 'bekliyor', olusturuldu: new Date().toISOString() };
        yaz((l) => [kanit, ...l]);
        return { kanit };
      },
      onayla: (id, opts = {}) => {
        const k = anlik.current.find((x) => x.id === id);
        if (!k || k.durum !== 'bekliyor') return { hata: 'Bu gönderi zaten sonuçlandı.' };
        const foto = opts.foto ?? k.foto;
        const r = kazan(k.userId, k.tur === 'harita' ? 'yorum' : 'instagram', {
          businessId: k.businessId,
          bolge: k.bolge,
          foto,
          aciklama: k.tur === 'harita' ? `Google Haritalar yorumu: ${getBusiness(k.businessId ?? '')?.name ?? 'işletme'}${foto ? ' (fotoğraflı)' : ''}` : 'Instagram hikayesi',
        });
        if ('hata' in r) return r;
        yaz((l) => l.map((x) => (x.id === id ? { ...x, foto, durum: 'onayli', miktar: r.miktar, sonuclandi: new Date().toISOString() } : x)));
        return r;
      },
      reddet: (id, neden) =>
        yaz((l) => l.map((x) => (x.id === id ? { ...x, durum: 'reddedildi', redNedeni: neden, sonuclandi: new Date().toISOString() } : x))),
    }),
    [kanitlar, gonderebilirMi, kazan, yaz],
  );

  return <KanitContext.Provider value={value}>{children}</KanitContext.Provider>;
}

export function useKanitlar() {
  const ctx = useContext(KanitContext);
  if (!ctx) throw new Error('useKanitlar, KanitProvider içinde kullanılmalı');
  return ctx;
}
