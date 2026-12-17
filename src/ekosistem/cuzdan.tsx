/**
 * MÜŞTERİ CÜZDANI (GEÇİCİ). Coin bakiyesi ve hareketleri, keskee Plus üyeliği, günlük çark hakları ve
 * çarktan kazanılan işyeri ödülleri (kuponlar). Sunucu bağlanana kadar telefonda saklanır.
 *
 * Kurallar (ayarlardan okunur): coin süresizdir, parayla satılmaz, başka kullanıcıya aktarılmaz.
 * Kazanım limitleri ve Plus çarpanı burada uygulanır; Plus ve çark ödemesiz (önizleme) çalışır.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { getBusiness, getDistrict } from '@/data';
import { uygulamaBolgesi } from '@/data/turkiye';
import { useAuth } from '@/lib/auth';
import { ayAnahtari, ayEkle, bolgeKazanimi, gunAnahtari, gunEkle, gunlukHak, type Ayarlar } from './ayarlar';
import { useAyarlar } from './ayarlar-context';
import { ANAHTAR, depo } from './depo';
import { bosHafta, bosOmur, buHafta, gorevBaslik, gorevIlerleme, seviyeSirasi, type HaftaSayaci, type OmurSayaci } from './oyun';

export type HareketTuru = 'kayit' | 'kampanya' | 'yorum' | 'davet' | 'seri' | 'ilce' | 'cark' | 'plus-hediye' | 'ek-hak' | 'giris' | 'instagram' | 'magaza' | 'gorev' | 'cekilis';

/** Kazanımın hesaplandığı bölge (il / ilçe kimliği, src/data/turkiye). */
export type Bolge = { ilId?: string; ilceId?: string };

/** Uygulamadaki ilçe kaydından (d1…) bölge. */
export const bolgeOf = (districtId?: string): Bolge => uygulamaBolgesi(districtId ? getDistrict(districtId)?.slug : undefined);

/** Kullanıcının davet kodu: hesap kimliğinden türetilir, her zaman aynıdır. */
export function davetKodu(userId: string) {
  let h = 5381;
  for (let i = 0; i < userId.length; i++) h = ((h << 5) + h + userId.charCodeAt(i)) >>> 0;
  return h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
}

export type Hareket = { id: string; tarih: string; miktar: number; aciklama: string; tur: HareketTuru };

export type PlusPlani = 'aylik' | 'yillik' | 'deneme' | 'cark';

export type Kupon = {
  id: string;
  odulId: string;
  baslik: string;
  businessId: string;
  kod: string;
  kazanildi: string; // ISO
  sonGun: string; // ISO, kazanıldıktan 7 gün sonra
  kullanildi?: string; // ISO
  /** Kazanıldığı andaki keskee payı (yüzde); ortak karşılanan ödüllerin hesabı için. */
  keskeePayi?: number;
};

export type Cuzdan = {
  bakiye: number;
  hareketler: Hareket[];
  plus?: { plan: PlusPlani; bitis: string };
  denemeKullanildi?: boolean;
  /** Plus aylık hediye coin'in verildiği son ay (YYYY-MM). */
  hediyeAyi?: string;
  kayitOdulu?: boolean;
  cark: { gun: string; kullanilan: number; ekHak: number };
  /** Kampanya kullanımı günlük sayaç. */
  kampanya: { gun: string; adet: number; isyerleri: string[] };
  davet: { ay: string; adet: number };
  /** Başkasının davet kodunu kullandı mı (hesap başına bir kez). */
  davetKoduKullanildi?: boolean;
  /** Günlük giriş: son alınan gün ve art arda gün sayısı. */
  giris: { son: string; seri: number };
  ilceler: string[];
  kuponlar: Kupon[];
  /** Bugüne kadar kazanılan toplam coin (harcamalar düşülmez); seviye buna göre. */
  xp: number;
  /** Ödülü verilen en yüksek seviye ve kullanıcının "seviye atladın" notunu gördüğü seviye. */
  seviye: { odullu: number; gorulen: number };
  /** Haftalık görev sayaçları. */
  hafta: HaftaSayaci;
  /** Rozetler için ömür boyu sayaçlar. */
  omur: OmurSayaci;
};

export type Olay = 'kayit' | 'kampanya' | 'yorum' | 'davet' | 'seri' | 'ilce' | 'instagram';
export type KazanimSonucu = { miktar: number } | { hata: string };

const bosCuzdan = (): Cuzdan => ({
  bakiye: 0,
  hareketler: [],
  cark: { gun: '', kullanilan: 0, ekHak: 0 },
  kampanya: { gun: '', adet: 0, isyerleri: [] },
  davet: { ay: '', adet: 0 },
  giris: { son: '', seri: 0 },
  ilceler: [],
  kuponlar: [],
  xp: 0,
  seviye: { odullu: 0, gorulen: 0 },
  hafta: bosHafta(),
  omur: bosOmur(),
});

const plusAktifMi = (c: Cuzdan, simdi = new Date()) => !!c.plus && gunAnahtari(simdi) <= c.plus.bitis;

const hareket = (miktar: number, aciklama: string, tur: HareketTuru): Hareket => ({
  id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  tarih: new Date().toISOString(),
  miktar,
  aciklama,
  tur,
});

const ekle = (c: Cuzdan, h: Hareket): Cuzdan => ({
  ...c,
  bakiye: c.bakiye + h.miktar,
  xp: c.xp + Math.max(0, h.miktar),
  hareketler: [h, ...c.hareketler].slice(0, 200),
});

/** Seviye atladıysa yeni seviyelerin çark haklarını bir kez ekler. */
function seviyeIsle(c: Cuzdan, a: Ayarlar): Cuzdan {
  if (!a.oyun.acik) return c;
  const sira = seviyeSirasi(a.oyun.seviyeler, c.xp);
  if (sira <= c.seviye.odullu) return c;
  const hak = a.oyun.seviyeler.slice(c.seviye.odullu + 1, sira + 1).reduce((t, s) => t + Math.max(0, s.carkHak), 0);
  return { ...c, cark: { ...c.cark, ekHak: c.cark.ekHak + hak }, seviye: { ...c.seviye, odullu: sira } };
}

/** Haftalık ve ömür boyu sayaçları günceller. */
function say(c: Cuzdan, f: (h: HaftaSayaci, o: OmurSayaci) => [HaftaSayaci, OmurSayaci]): Cuzdan {
  const [hafta, omur] = f(buHafta(c.hafta), c.omur);
  return { ...c, hafta, omur };
}

const ekleTekil = (l: string[], x?: string) => (x && !l.includes(x) ? [...l, x] : l);

/** Plus aktifse ve bu ay verilmediyse aylık hediyeyi ekler. */
function hediyeVer(c: Cuzdan, a: Ayarlar): Cuzdan {
  const ay = ayAnahtari();
  if (!plusAktifMi(c) || c.hediyeAyi === ay || a.kazanim.plusAylikHediye <= 0) return c;
  return { ...ekle(c, hareket(a.kazanim.plusAylikHediye, 'keskee Plus aylık hediyesi', 'plus-hediye')), hediyeAyi: ay };
}

const olayAciklamasi: Record<Olay, string> = {
  kayit: 'Kayıt hediyesi',
  kampanya: 'Kampanya kullanımı',
  yorum: 'Google Haritalar yorumu',
  instagram: 'Instagram hikayesi',
  davet: 'Arkadaş daveti',
  seri: 'Haftalık seri',
  ilce: 'Yeni ilçe keşfi',
};

type Ctx = {
  hazir: boolean;
  cuzdan: (userId?: string) => Cuzdan;
  plusAktif: (userId?: string) => boolean;
  /** Kurallara ve limitlere göre coin kazandırır. */
  kazan: (
    userId: string,
    olay: Olay,
    opts?: { businessId?: string; districtId?: string; aciklama?: string; bolge?: Bolge; foto?: boolean },
  ) => KazanimSonucu;
  /** Günlük giriş ödülü; 7 gün art arda girişte haftalık seri ödülü de eklenir. */
  gunlukGirisAl: (userId: string, bolge?: Bolge) => { miktar: number; seri: number; bonus: number } | { hata: string };
  /** Arkadaşın davet kodunu kullanır: ikinize de davet ödülü (bu telefonda giriş yapmış hesaplar arasında). */
  davetKoduKullan: (userId: string, kod: string, bolge?: Bolge) => KazanimSonucu;
  /** Coin harcar (mağaza); bakiye yetmezse hata. */
  harca: (userId: string, miktar: number, aciklama: string, tur: HareketTuru) => KazanimSonucu;
  /** Çark ödülü gibi doğrudan coin ekler (çarpan uygulanmaz). */
  coinEkle: (userId: string, miktar: number, aciklama: string, tur: HareketTuru) => void;
  /** Bugünkü çark hakları. */
  carkHakki: (userId?: string) => { gunluk: number; kullanilan: number; ekHak: number; kalan: number };
  /** Bir hak düşer; hak yoksa false. */
  carkHakKullan: (userId: string) => boolean;
  /** Coin karşılığı 1 ek çevirme hakkı alır. */
  ekHakAl: (userId: string) => KazanimSonucu;
  plusBaslat: (userId: string, plan: Exclude<PlusPlani, 'cark'>) => void;
  plusGunuEkle: (userId: string, gun: number) => void;
  plusIptal: (userId: string) => void;
  kuponEkle: (userId: string, k: Kupon) => void;
  kuponKullan: (userId: string, kuponId: string) => void;
  /** Yalnızca geliştirme: bugünkü çark haklarını yeniler. */
  hakkiYenile: (userId: string) => void;
  /** Tamamlanan haftalık görevin ödülünü alır. */
  gorevOdulAl: (userId: string, gorevId: string) => KazanimSonucu;
  /** "Seviye atladın" notu görüldü. */
  seviyeGoruldu: (userId: string) => void;
};

const CuzdanContext = createContext<Ctx | null>(null);

export function CuzdanProvider({ children }: { children: ReactNode }) {
  const { ayarlar } = useAyarlar();
  const { user } = useAuth();
  const [cuzdanlar, setCuzdanlar] = useState<Record<string, Cuzdan>>({});
  const [hazir, setHazir] = useState(false);
  const ilk = useRef(true);
  // Güncelleyiciler en son ayarları okusun (kapanış eski değerde kalmasın).
  const ayarRef = useRef(ayarlar);
  useEffect(() => {
    ayarRef.current = ayarlar;
  }, [ayarlar]);
  // Aynı karede art arda çağrılara doğru sonuç verebilmek için anlık kopya.
  const anlik = useRef(cuzdanlar);

  useEffect(() => {
    depo.oku<Record<string, Cuzdan>>(ANAHTAR.cuzdanlar).then((k) => {
      if (k) {
        // Eski kayıtta eksik alanlar varsayılanla tamamlansın.
        const tam = Object.fromEntries(
          Object.entries(k).map(([id, c]) => {
            const x: Cuzdan = { ...bosCuzdan(), ...c };
            // Seviye öncesi kayıt: toplam kazancı hareketlerden çıkar, geçmiş seviyeler için hak verme.
            if (c.xp == null) {
              x.xp = x.hareketler.reduce((t, h) => t + Math.max(0, h.miktar), 0);
              const sira = seviyeSirasi(ayarRef.current.oyun.seviyeler, x.xp);
              x.seviye = { odullu: sira, gorulen: sira };
            }
            return [id, x];
          }),
        );
        anlik.current = tam;
        setCuzdanlar(tam);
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
    depo.yaz(ANAHTAR.cuzdanlar, cuzdanlar);
  }, [cuzdanlar, hazir]);

  const al = useCallback((id?: string) => (id ? (anlik.current[id] ?? bosCuzdan()) : bosCuzdan()), []);

  const yaz = useCallback((id: string, f: (c: Cuzdan) => Cuzdan) => {
    const yeni = seviyeIsle(f(anlik.current[id] ?? bosCuzdan()), ayarRef.current);
    anlik.current = { ...anlik.current, [id]: yeni };
    setCuzdanlar(anlik.current);
  }, []);

  // Plus üyesine ayda bir hediye coin.
  useEffect(() => {
    if (!hazir || user?.role !== 'musteri') return;
    const c = al(user.id);
    const y = hediyeVer(c, ayarlar);
    if (y !== c) yaz(user.id, () => y);
  }, [hazir, user, ayarlar, al, yaz]);

  const kazan = useCallback<Ctx['kazan']>(
    (id, olay, opts = {}) => {
      const a = ayarRef.current;
      // Bölge: açıkça verilen ya da işletmenin / ilçenin bölgesi; yoksa Türkiye geneli.
      const ilce = opts.districtId ?? (opts.businessId ? getBusiness(opts.businessId)?.districtId : undefined);
      const b = opts.bolge ?? bolgeOf(ilce);
      const k = bolgeKazanimi(a, b.ilId, b.ilceId);
      const c = al(id);
      const bugun = gunAnahtari();
      let taban = 0;
      let sonra = (x: Cuzdan) => x;

      if (olay === 'kayit') {
        if (c.kayitOdulu) return { hata: 'Kayıt hediyesi daha önce verildi.' };
        taban = k.kayit;
        sonra = (x) => ({ ...x, kayitOdulu: true });
      } else if (olay === 'kampanya') {
        const sayac = c.kampanya.gun === bugun ? c.kampanya : { gun: bugun, adet: 0, isyerleri: [] };
        if (sayac.adet >= k.kampanyaGunluk) return { hata: `Bugün kampanya kullanımından en fazla ${k.kampanyaGunluk} kez kazanılabilir.` };
        const ayni = sayac.isyerleri.filter((b) => b === opts.businessId).length;
        if (opts.businessId && ayni >= k.kampanyaAyniIsyeriGunluk)
          return { hata: `Aynı işyerinden günde en fazla ${k.kampanyaAyniIsyeriGunluk} kez kazanılabilir.` };
        taban = k.kampanya;
        sonra = (x) => ({ ...x, kampanya: { gun: bugun, adet: sayac.adet + 1, isyerleri: [...sayac.isyerleri, opts.businessId ?? ''] } });
      } else if (olay === 'davet') {
        const ay = ayAnahtari();
        const sayac = c.davet.ay === ay ? c.davet : { ay, adet: 0 };
        if (sayac.adet >= k.davetAylik) return { hata: `Ayda en fazla ${k.davetAylik} davetten kazanılabilir.` };
        taban = k.davetEden;
        sonra = (x) => ({ ...x, davet: { ay, adet: sayac.adet + 1 } });
      } else if (olay === 'ilce') {
        if (!opts.districtId || c.ilceler.includes(opts.districtId)) return { hata: 'Bu ilçe daha önce keşfedildi.' };
        taban = k.yeniIlce;
        sonra = (x) => ({ ...x, ilceler: [...x.ilceler, opts.districtId!] });
      } else if (olay === 'yorum') {
        // Google Haritalar yorumu; limitler gönderim sırasında (kanitlar) uygulanır.
        taban = k.yorum + (opts.foto ? k.haritaFoto : 0);
      } else if (olay === 'instagram') {
        taban = k.instagramHikaye;
      } else {
        taban = k.haftalikSeri;
      }

      const miktar = Math.round(taban * (plusAktifMi(c) ? k.plusCarpan : 1));
      if (miktar <= 0) return { hata: 'Bu işlem için coin kazanımı kapalı.' };
      const kategori = opts.businessId ? getBusiness(opts.businessId)?.categoryId : undefined;
      const sayac = (x: Cuzdan) =>
        say(x, (h, o) =>
          olay === 'kampanya'
            ? [
                { ...h, mekanlar: ekleTekil(h.mekanlar, opts.businessId) },
                { ...o, mekanlar: ekleTekil(o.mekanlar, opts.businessId), kategori: kategori ? { ...o.kategori, [kategori]: (o.kategori[kategori] ?? 0) + 1 } : o.kategori },
              ]
            : olay === 'davet'
              ? [{ ...h, davet: h.davet + 1 }, { ...o, davet: o.davet + 1 }]
              : olay === 'yorum'
                ? [{ ...h, yorum: h.yorum + 1 }, { ...o, yorum: o.yorum + 1 }]
                : [h, o],
        );
      yaz(id, (x) => sayac(sonra(ekle(x, hareket(miktar, opts.aciklama ?? olayAciklamasi[olay], olay)))));
      return { miktar };
    },
    [al, yaz],
  );

  const gunlukGirisAl = useCallback<Ctx['gunlukGirisAl']>(
    (id, bolge = {}) => {
      const a = ayarRef.current;
      const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
      const c = al(id);
      const bugun = gunAnahtari();
      if (c.giris.son === bugun) return { hata: 'Bugünkü ödülünü aldın. Yarın yine gel.' };
      const seri = c.giris.son === gunAnahtari(gunEkle(-1)) ? c.giris.seri + 1 : 1;
      const carpan = plusAktifMi(c) ? k.plusCarpan : 1;
      const miktar = Math.round(k.gunlukGiris * carpan);
      const bonus = seri % 7 === 0 ? Math.round(k.haftalikSeri * carpan) : 0;
      if (miktar <= 0 && bonus <= 0) return { hata: 'Günlük giriş ödülü şu an kapalı.' };
      yaz(id, (x) => {
        let y: Cuzdan = say({ ...x, giris: { son: bugun, seri } }, (h, o) => [
          { ...h, girisGun: h.girisGun + 1 },
          { ...o, enUzunSeri: Math.max(o.enUzunSeri, seri) },
        ]);
        if (miktar > 0) y = ekle(y, hareket(miktar, `Günlük giriş (${seri}. gün)`, 'giris'));
        if (bonus > 0) y = ekle(y, hareket(bonus, '7 gün art arda giriş', 'seri'));
        return y;
      });
      return { miktar, seri, bonus };
    },
    [al, yaz],
  );

  const davetKoduKullan = useCallback<Ctx['davetKoduKullan']>(
    (id, kod, bolge = {}) => {
      const k = bolgeKazanimi(ayarRef.current, bolge.ilId, bolge.ilceId);
      const c = al(id);
      const temiz = kod.trim().toUpperCase();
      if (c.davetKoduKullanildi) return { hata: 'Davet kodu hesap başına bir kez kullanılabilir.' };
      if (temiz === davetKodu(id)) return { hata: 'Kendi davet kodunu kullanamazsın.' };
      const davetEden = Object.keys(anlik.current).find((x) => x !== id && davetKodu(x) === temiz);
      if (!davetEden) return { hata: 'Bu kod bulunamadı. Kodu doğru yazdığından emin ol.' };
      const e = al(davetEden);
      const ay = ayAnahtari();
      const sayac = e.davet.ay === ay ? e.davet : { ay, adet: 0 };
      const edilen = Math.round(k.davetEdilen * (plusAktifMi(c) ? k.plusCarpan : 1));
      yaz(id, (x) => ({ ...(edilen > 0 ? ekle(x, hareket(edilen, 'Davet koduyla katıldın', 'davet')) : x), davetKoduKullanildi: true }));
      // Davet edenin aylık sınırı dolduysa yalnızca yeni kullanıcı kazanır.
      const eden = sayac.adet < k.davetAylik ? Math.round(k.davetEden * (plusAktifMi(e) ? k.plusCarpan : 1)) : 0;
      yaz(davetEden, (x) =>
        say(eden > 0 ? { ...ekle(x, hareket(eden, 'Arkadaş daveti', 'davet')), davet: { ay, adet: sayac.adet + 1 } } : x, (h, o) => [
          { ...h, davet: h.davet + 1 },
          { ...o, davet: o.davet + 1 },
        ]),
      );
      return { miktar: edilen };
    },
    [al, yaz],
  );

  const carkHakki = useCallback<Ctx['carkHakki']>(
    (id) => {
      const c = al(id);
      const gunluk = gunlukHak(ayarlar, plusAktifMi(c));
      const bugun = c.cark.gun === gunAnahtari();
      const kullanilan = bugun ? c.cark.kullanilan : 0;
      const ekHak = c.cark.ekHak;
      return { gunluk, kullanilan, ekHak, kalan: Math.max(0, gunluk - kullanilan) + ekHak };
    },
    // cuzdanlar: hak değişince yeniden hesaplansın.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [al, ayarlar, cuzdanlar],
  );

  const value = useMemo<Ctx>(
    () => ({
      hazir,
      cuzdan: (id) => (id ? (cuzdanlar[id] ?? bosCuzdan()) : bosCuzdan()),
      plusAktif: (id) => !!id && plusAktifMi(cuzdanlar[id] ?? bosCuzdan()),
      kazan,
      gunlukGirisAl,
      davetKoduKullan,
      harca: (id, miktar, aciklama, tur) => {
        const c = al(id);
        if (miktar <= 0) return { hata: 'Geçersiz tutar.' };
        if (c.bakiye < miktar) return { hata: `Yeterli ${ayarRef.current.coin.ad} yok (${miktar - c.bakiye} eksik).` };
        yaz(id, (x) => ekle(x, hareket(-miktar, aciklama, tur)));
        return { miktar };
      },
      coinEkle: (id, miktar, aciklama, tur) => yaz(id, (c) => ekle(c, hareket(miktar, aciklama, tur))),
      carkHakki,
      carkHakKullan: (id) => {
        const c = al(id);
        const bugun = gunAnahtari();
        const gunluk = gunlukHak(ayarRef.current, plusAktifMi(c));
        const kullanilan = c.cark.gun === bugun ? c.cark.kullanilan : 0;
        if (kullanilan < gunluk) {
          yaz(id, (x) => say({ ...x, cark: { gun: bugun, kullanilan: kullanilan + 1, ekHak: x.cark.ekHak } }, (h, o) => [{ ...h, cark: h.cark + 1 }, o]));
          return true;
        }
        if (c.cark.ekHak > 0) {
          yaz(id, (x) => say({ ...x, cark: { gun: bugun, kullanilan, ekHak: x.cark.ekHak - 1 } }, (h, o) => [{ ...h, cark: h.cark + 1 }, o]));
          return true;
        }
        return false;
      },
      ekHakAl: (id) => {
        const a = ayarRef.current;
        if (!a.cark.coinleEkHak) return { hata: 'Coin ile ek hak şu an kapalı.' };
        const c = al(id);
        if (c.bakiye < a.cark.ekHakBedeli) return { hata: `Yeterli ${a.coin.ad} yok.` };
        yaz(id, (x) => ({
          ...ekle(x, hareket(-a.cark.ekHakBedeli, 'Çark ek hakkı', 'ek-hak')),
          cark: { ...x.cark, ekHak: x.cark.ekHak + 1 },
        }));
        return { miktar: a.cark.ekHakBedeli };
      },
      plusBaslat: (id, plan) =>
        yaz(id, (c) => {
          const a = ayarRef.current;
          const bitis = plan === 'yillik' ? ayEkle(12) : plan === 'aylik' ? ayEkle(1) : gunEkle(a.fiyat.plusDenemeGun);
          const y: Cuzdan = { ...c, plus: { plan, bitis: gunAnahtari(bitis) }, denemeKullanildi: c.denemeKullanildi || plan === 'deneme' };
          return hediyeVer(y, a);
        }),
      plusGunuEkle: (id, gun) =>
        yaz(id, (c) => {
          const temel = plusAktifMi(c) ? new Date(c.plus!.bitis + 'T12:00:00') : new Date();
          return { ...c, plus: { plan: c.plus && plusAktifMi(c) ? c.plus.plan : 'cark', bitis: gunAnahtari(gunEkle(gun, temel)) } };
        }),
      plusIptal: (id) => yaz(id, (c) => ({ ...c, plus: undefined })),
      kuponEkle: (id, k) => yaz(id, (c) => ({ ...c, kuponlar: [k, ...c.kuponlar] })),
      kuponKullan: (id, kuponId) =>
        yaz(id, (c) => ({ ...c, kuponlar: c.kuponlar.map((k) => (k.id === kuponId ? { ...k, kullanildi: new Date().toISOString() } : k)) })),
      hakkiYenile: (id) => yaz(id, (c) => ({ ...c, cark: { gun: '', kullanilan: 0, ekHak: c.cark.ekHak } })),
      gorevOdulAl: (id, gorevId) => {
        const a = ayarRef.current;
        const g = a.oyun.gorevler.find((x) => x.id === gorevId);
        if (!a.oyun.acik || !g || !g.aktif) return { hata: 'Bu görev şu an yok.' };
        const h = buHafta(al(id).hafta);
        if (h.alinan.includes(g.id)) return { hata: 'Bu haftanın ödülünü aldın.' };
        if (gorevIlerleme(g, h) < g.hedef) return { hata: 'Görev henüz tamamlanmadı.' };
        if (g.odul <= 0) return { hata: 'Bu görevin ödülü şu an kapalı.' };
        yaz(id, (x) => {
          const y = ekle(x, hareket(g.odul, `Haftalık görev: ${gorevBaslik(g)}`, 'gorev'));
          const hh = buHafta(y.hafta);
          return { ...y, hafta: { ...hh, alinan: [...hh.alinan, g.id] } };
        });
        return { miktar: g.odul };
      },
      seviyeGoruldu: (id) => yaz(id, (c) => ({ ...c, seviye: { ...c.seviye, gorulen: c.seviye.odullu } })),
    }),
    [hazir, cuzdanlar, kazan, gunlukGirisAl, davetKoduKullan, carkHakki, al, yaz],
  );

  return <CuzdanContext.Provider value={value}>{children}</CuzdanContext.Provider>;
}

export function useCuzdan() {
  const ctx = useContext(CuzdanContext);
  if (!ctx) throw new Error('useCuzdan, CuzdanProvider içinde kullanılmalı');
  return ctx;
}

/** Giriş yapmış müşterinin cüzdanı (kısayol). */
export function useBenimCuzdanim() {
  const { user } = useAuth();
  const z = useCuzdan();
  const id = user?.role === 'musteri' ? user.id : undefined;
  return { userId: id, cuzdan: z.cuzdan(id), plus: z.plusAktif(id), hak: z.carkHakki(id) };
}
