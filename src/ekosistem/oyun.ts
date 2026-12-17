/**
 * SEVİYE, HAFTALIK GÖREV VE ROZETLER. Saf model ve hesaplar (React ya da depolama yok).
 *
 * - Seviye, bugüne kadar kazanılan toplam coin'e (harcananlar düşülmez) göre belirlenir. Seviye
 *   atlayınca çarkta ek çevirme hakkı verilir. Eşikler ve haklar yönetici panelinden değişir.
 * - Haftalık görevler pazartesi sıfırlanır; tamamlanan görevin ödülü elle alınır.
 * - Rozetler kalıcıdır, kullanıcının geçmişinden hesaplanır; yönetici ayarı yoktur.
 */

export type Seviye = {
  ad: string;
  /** Bu seviyeye ulaşmak için gereken toplam kazanç (coin). İlk seviye 0. */
  esik: number;
  /** Bu seviyeye ulaşınca bir kez verilen çark ek hakkı. */
  carkHak: number;
};

export type GorevTuru = 'kampanya-mekan' | 'giris-gun' | 'davet' | 'yorum' | 'cark';

export type Gorev = { id: string; tur: GorevTuru; hedef: number; odul: number; aktif: boolean };

/** Bu haftanın sayaçları (pazartesi sıfırlanır). */
export type HaftaSayaci = {
  /** Haftanın pazartesisi, YYYY-MM-DD. */
  anahtar: string;
  mekanlar: string[];
  girisGun: number;
  davet: number;
  yorum: number;
  cark: number;
  /** Ödülü alınan görevler. */
  alinan: string[];
};

/** Rozetler için ömür boyu sayaçlar. */
export type OmurSayaci = {
  /** Kategoriye göre kampanya kullanımı (kafe, pastane…). */
  kategori: Record<string, number>;
  mekanlar: string[];
  davet: number;
  yorum: number;
  enUzunSeri: number;
};

/** Amasya'ya göre adlandırılmış seviyeler: yoldan gelen yolcudan şehzadeye. */
export const varsayilanSeviyeler: Seviye[] = [
  { ad: 'Yolcu', esik: 0, carkHak: 0 },
  { ad: 'Gezgin', esik: 150, carkHak: 1 },
  { ad: 'Kaşif', esik: 400, carkHak: 1 },
  { ad: 'Müdavim', esik: 900, carkHak: 2 },
  { ad: 'Yalıboyu', esik: 1800, carkHak: 2 },
  { ad: 'Şehzade', esik: 3500, carkHak: 3 },
];

export const varsayilanGorevler: Gorev[] = [
  { id: 'g-mekan', tur: 'kampanya-mekan', hedef: 3, odul: 40, aktif: true },
  { id: 'g-giris', tur: 'giris-gun', hedef: 5, odul: 25, aktif: true },
  { id: 'g-davet', tur: 'davet', hedef: 1, odul: 30, aktif: true },
  { id: 'g-yorum', tur: 'yorum', hedef: 1, odul: 20, aktif: true },
  { id: 'g-cark', tur: 'cark', hedef: 3, odul: 10, aktif: false },
];

export const gorevTuruAdi: Record<GorevTuru, string> = {
  'kampanya-mekan': 'Farklı mekanlarda kampanya',
  'giris-gun': 'Günlük ödül',
  davet: 'Arkadaş daveti',
  yorum: 'Google Haritalar yorumu',
  cark: 'Çark',
};

/** Görevin kullanıcıya görünen cümlesi. */
export function gorevBaslik(g: Gorev) {
  switch (g.tur) {
    case 'kampanya-mekan':
      return g.hedef === 1 ? 'Bir mekanda kampanya kullan' : `${g.hedef} farklı mekanda kampanya kullan`;
    case 'giris-gun':
      return `${g.hedef} gün günlük ödülünü al`;
    case 'davet':
      return g.hedef === 1 ? 'Bir arkadaşını davet et' : `${g.hedef} arkadaşını davet et`;
    case 'yorum':
      return g.hedef === 1 ? 'Bir Google Haritalar yorumun onaylansın' : `${g.hedef} Google Haritalar yorumun onaylansın`;
    case 'cark':
      return `Çarkı ${g.hedef} kez çevir`;
  }
}

export function gorevIlerleme(g: Gorev, h: HaftaSayaci) {
  const n = g.tur === 'kampanya-mekan' ? h.mekanlar.length : g.tur === 'giris-gun' ? h.girisGun : g.tur === 'davet' ? h.davet : g.tur === 'yorum' ? h.yorum : h.cark;
  return Math.min(n, g.hedef);
}

const yerel = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Haftanın pazartesisi (yerel), YYYY-MM-DD. */
export function haftaAnahtari(d = new Date()) {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return yerel(x);
}

/** Pazartesiye kalan gün (bugün pazar ise 1). */
export function haftaBitimineGun(d = new Date()) {
  return 7 - ((d.getDay() + 6) % 7);
}

export const bosHafta = (anahtar = haftaAnahtari()): HaftaSayaci => ({ anahtar, mekanlar: [], girisGun: 0, davet: 0, yorum: 0, cark: 0, alinan: [] });
export const bosOmur = (): OmurSayaci => ({ kategori: {}, mekanlar: [], davet: 0, yorum: 0, enUzunSeri: 0 });

/** Bu haftanın sayacı: eski haftaya aitse boş. */
export const buHafta = (h: HaftaSayaci | undefined) => (h && h.anahtar === haftaAnahtari() ? h : bosHafta());

/** Toplam kazanca göre seviye sırası (0'dan). */
export function seviyeSirasi(seviyeler: Seviye[], xp: number) {
  let i = 0;
  for (let k = 0; k < seviyeler.length; k++) if (xp >= seviyeler[k].esik) i = k;
  return i;
}

export function seviyeDurumu(seviyeler: Seviye[], xp: number) {
  const i = seviyeSirasi(seviyeler, xp);
  const s = seviyeler[i];
  const sonraki = seviyeler[i + 1];
  const ilerleme = sonraki ? Math.max(0, Math.min(1, (xp - s.esik) / Math.max(1, sonraki.esik - s.esik))) : 1;
  return { sira: i, seviye: s, sonraki, ilerleme, kalan: sonraki ? Math.max(0, sonraki.esik - xp) : 0 };
}

/** Kaydetmeyi engelleyen seviye hataları. */
export function seviyeHatalari(seviyeler: Seviye[]) {
  const h: string[] = [];
  if (seviyeler[0]?.esik !== 0) h.push('İlk seviyenin eşiği 0 olmalı.');
  for (let i = 1; i < seviyeler.length; i++) if (!(seviyeler[i].esik > seviyeler[i - 1].esik)) h.push(`${seviyeler[i].ad}: eşik bir önceki seviyeden büyük olmalı.`);
  if (seviyeler.some((s) => !s.ad.trim())) h.push('Seviye adları boş olamaz.');
  return h;
}

/* ---------- Rozetler ---------- */

/** Rozetin içindeki çizim: kategori çizimi (kafe, pastane…) ya da rozete özel çizim. */
export type RozetCizimi = 'kafe' | 'kahveci' | 'restoran' | 'pastane' | 'kahvalti' | 'ilce' | 'seri' | 'davet' | 'yorum';

export type Rozet = { id: string; ad: string; aciklama: string; cizim: RozetCizimi; hedef: number; deger: (o: OmurSayaci, ilceSayisi: number) => number };

export const ROZETLER: Rozet[] = [
  { id: 'demlik', ad: 'Demlik', aciklama: 'Kafe ve kahvecilerde 5 kampanya', cizim: 'kafe', hedef: 5, deger: (o) => (o.kategori.kafe ?? 0) + (o.kategori.kahveci ?? 0) },
  { id: 'tatli-dil', ad: 'Tatlı dil', aciklama: 'Pastanelerde 3 kampanya', cizim: 'pastane', hedef: 3, deger: (o) => o.kategori.pastane ?? 0 },
  { id: 'sofra', ad: 'Sofra', aciklama: 'Restoranlarda 3 kampanya', cizim: 'restoran', hedef: 3, deger: (o) => o.kategori.restoran ?? 0 },
  { id: 'erkenci', ad: 'Erkenci', aciklama: 'Kahvaltıda 3 kampanya', cizim: 'kahvalti', hedef: 3, deger: (o) => o.kategori.kahvalti ?? 0 },
  { id: 'ilce', ad: 'İlçe ilçe', aciklama: '3 farklı ilçede kampanya kullan', cizim: 'ilce', hedef: 3, deger: (_o, n) => n },
  { id: 'seri', ad: 'Yedi gün', aciklama: '7 gün art arda gel', cizim: 'seri', hedef: 7, deger: (o) => o.enUzunSeri },
  { id: 'cay', ad: 'Çay benden', aciklama: '3 arkadaşını davet et', cizim: 'davet', hedef: 3, deger: (o) => o.davet },
  { id: 'kalem', ad: 'Kalem', aciklama: '3 Google Haritalar yorumu', cizim: 'yorum', hedef: 3, deger: (o) => o.yorum },
];
