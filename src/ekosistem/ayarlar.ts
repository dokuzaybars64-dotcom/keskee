/**
 * EKOSİSTEM AYARLARI. Fiyatlar, coin adı ve kazanma kuralları, ortak ödül paylaşımı, çark ve
 * işletme bazındaki kararlar koda gömülmez; yönetici panelinden değiştirilir. Bu dosya yalnızca
 * modeli, varsayılanları ve saf hesapları içerir (React ya da depolama yok).
 */
import type { Business } from '@/data';
import { varsayilanGorevler, varsayilanSeviyeler, type Gorev, type Seviye } from './oyun';

/* ---------- Tipler ---------- */

export type OdulTuru = 'coin' | 'plus-gunu' | 'isyeri' | 'tekrar';

export type CarkOdulu = {
  id: string;
  /** Ödülün adı (coin ödülünde boş bırakılabilir: "10 keskee coin" gibi otomatik yazılır). */
  ad: string;
  /** Çarkın üstündeki kısa yazı; boşsa türünden üretilir. */
  kisa?: string;
  tur: OdulTuru;
  /** Coin miktarı ya da Plus gün sayısı. İşyeri ödülü ve "tekrar dene" için kullanılmaz. */
  deger: number;
  /** İşyeri ödülünün kullanılacağı işletme. */
  businessId?: string;
  /** Çıkma şansı, yüzde. Aktif ödüllerin toplamı 100 olmalı. */
  sans: number;
  /** Kalan adet; null = sınırsız. Biten ödülün payı "tekrar dene"ye kayar. */
  stok: number | null;
  aktif: boolean;
};

export type Paket = 'ucretsiz' | 'pro' | 'pro-plus';
export type OdulBedeliModu = 'isyeri' | 'ortak';
export type DogrulamaModu = 'qr' | 'qr-kod';

export type IsletmeAyari = {
  paket: Paket;
  /** Satın alınan paketin bitişi (YYYY-MM-DD); yoksa süresiz (örnek veri). */
  paketBitis?: string;
  /** İşyerinde kullanılan ödüllerin bedeli: yalnızca işyeri mi, keskee ile ortak mı. */
  odulBedeli: OdulBedeliModu;
  /** Ortak modda keskee'nin payı (yüzde); boşsa genel varsayılan oran. */
  keskeeYuzde?: number;
  /** Kampanya kullanımı: yalnızca işyerinin QR kodu ya da QR + müşterinin tek kullanımlık kodu. */
  dogrulama: DogrulamaModu;
  kurucuUye: boolean;
  /** Kurucu üyeye verilen ücretsiz Pro süresi (ay). */
  ucretsizProAy: number;
  /** Kurucu üyeliğin ücretsiz Pro bitişi (YYYY-MM-DD). */
  kurucuBitis?: string;
  /** Yönetici mavi tiki elle kapattı mı. */
  maviTikKapali: boolean;
};

/** Coin ile alınan mağaza ödülü (işyerinde kullanılan kupon). */
export type MagazaUrunu = {
  id: string;
  ad: string;
  businessId: string;
  /** Fiyatı (coin). */
  bedel: number;
  /** Kalan adet; null = sınırsız. */
  stok: number | null;
  /** Alındıktan sonra kaç gün içinde kullanılmalı. */
  gecerlilikGun: number;
  aktif: boolean;
};

export type CekilisDurumu = 'taslak' | 'yayinda' | 'bitti' | 'iptal';

/**
 * KeePara ile bilet alınan çekiliş. Türkiye'de çekilişli kampanyalar Milli Piyango İdaresi izniyle
 * düzenlenir: izin numarası ve tarihi girilmeden çekiliş yayına alınamaz, ayrıca genel anahtar
 * (`cekilis.acik`) kapalıyken hiçbir çekiliş müşteriye görünmez.
 */
export type Cekilis = {
  id: string;
  ad: string;
  odul: string;
  /** Ödülün verildiği işletme (isteğe bağlı). */
  businessId?: string;
  biletBedeli: number;
  kisiBasiEnFazla: number;
  kazananSayisi: number;
  /** Bilet satışının son günü (YYYY-MM-DD). */
  satisBitis: string;
  /** Çekilişin yapılacağı gün (YYYY-MM-DD). */
  cekilisTarihi: string;
  /** Milli Piyango İdaresi izin yazısının sayısı ve tarihi. */
  izinNo: string;
  izinTarihi: string;
  /** Katılım koşulları (izin yazısındaki koşullarla aynı olmalı). */
  kosullar: string;
  durum: CekilisDurumu;
};

/** Bölgeye (il ya da ilçe) göre değiştirilebilen kazanım miktarları. */
export type BolgeselKazanim = 'gunlukGiris' | 'kampanya' | 'yorum' | 'haritaFoto' | 'instagramHikaye' | 'davetEden' | 'davetEdilen' | 'yeniIlce';

export type BolgeAyari = {
  /** Yalnızca yazılan alanlar bu bölgede geçerli; yazılmayanlar üst bölgeden (il → Türkiye) gelir. */
  kazanim: Partial<Record<BolgeselKazanim, number>>;
};

export type Ayarlar = {
  surum: 1;
  fiyat: {
    plusAylik: number;
    plusYillik: number;
    plusDenemeGun: number;
    proAylik: number;
    proPlusAylik: number;
    /** İşletme paketlerinde yıllık ödemede indirim (yüzde). */
    yillikIndirimYuzde: number;
  };
  coin: {
    /** Uygulamanın her yerinde görünen ad (ör. keskee coin, kee para, kespara). */
    ad: string;
    /** Çark gibi dar yerlerde kısa ad. */
    kisaAd: string;
  };
  kazanim: {
    kayit: number;
    /** Günlük giriş (uygulamayı açıp "Bugünkü ödülümü al"). */
    gunlukGiris: number;
    kampanya: number;
    kampanyaGunluk: number;
    kampanyaAyniIsyeriGunluk: number;
    /** Google Haritalar yorumu (işletme başına bir kez, ekran görüntüsü + yönetici onayı). */
    yorum: number;
    /** Yoruma fotoğraf da eklendiyse ek ödül. */
    haritaFoto: number;
    /** Haftada en fazla kaç Google Haritalar gönderisi. */
    haritaHaftalik: number;
    /** Instagram hikayesinde uygulamayı paylaşma (ekran görüntüsü + yönetici onayı). */
    instagramHikaye: number;
    instagramHaftalik: number;
    davetEden: number;
    davetEdilen: number;
    davetAylik: number;
    haftalikSeri: number;
    yeniIlce: number;
    plusCarpan: number;
    plusAylikHediye: number;
  };
  /** keskee Plus ayrıcalıkları: işletmelerin yeni kampanyada seçebileceği seçenekler. */
  plus: {
    /** İşletme "yalnızca Plus üyeleri" kampanyası açabilir. */
    ozelKampanya: boolean;
    /** İşletme "Plus üyelerine önce" (erken erişim) seçebilir. */
    erkenErisim: boolean;
    /** Erken erişimde Plus üyelerinin kaç saat önce kullanabildiği. */
    erkenSaat: number;
  };
  /** Mekan fotoğrafları. */
  fotograf: {
    /** İşletmenin onaylı fotoğrafı yokken Google Haritalar'dan alınan demo görseller gösterilsin mi. Yayından önce kapatılmalı. */
    demoGorseller: boolean;
  };
  /** Çekilişler. Genel anahtar varsayılan olarak kapalı; MPİ izni olmadan açılmamalı. */
  cekilis: {
    acik: boolean;
    liste: Cekilis[];
  };
  /** Seviye ve haftalık görevler (KeePara sekmesi). */
  oyun: {
    acik: boolean;
    seviyeler: Seviye[];
    gorevler: Gorev[];
  };
  /** KeePara sekmesindeki paylaşım bilgileri. */
  keepara: {
    /** Hikayede etiketlenecek hesap (ör. @keskee). */
    instagramHesabi: string;
    /** Paylaşılan uygulama bağlantısı; boşsa yalnızca metin paylaşılır. */
    paylasimLinki: string;
  };
  /** Coin ile alınan ödüller. */
  magaza: MagazaUrunu[];
  /** İl ("amasya") ya da ilçe ("amasya-merzifon") kimliğine göre bölgesel kazanım miktarları. */
  bolgeler: Record<string, BolgeAyari>;
  /** İl ya da ilçe kimliğine göre yöneticinin yayın kararı; kaydı olmayan bölge varsayılanı kullanır (bkz. bolgeYayinda). */
  yayin: Record<string, boolean>;
  /** Ortak karşılanan ödüllerde varsayılan keskee payı (yüzde); işyeri payı = 100 - bu. */
  varsayilanKeskeeYuzde: number;
  kurucu: { kontenjan: number; ucretsizProAy: number };
  cark: {
    ucretsizGunluk: number;
    plusGunluk: number;
    coinleEkHak: boolean;
    ekHakBedeli: number;
    /** YYYY-MM-DD; boşsa sınır yok. */
    baslangic?: string;
    bitis?: string;
    oduller: CarkOdulu[];
  };
  /** İşletme kimliğine göre işletme ayarları; olmayan işletme varsayılanı kullanır. */
  isletmeler: Record<string, IsletmeAyari>;
};

/* ---------- Varsayılanlar ---------- */

export const varsayilanOduller: CarkOdulu[] = [
  { id: 'coin-10', ad: '', tur: 'coin', deger: 10, sans: 22, stok: null, aktif: true },
  { id: 'kahve', ad: 'Ücretsiz filtre kahve', kisa: 'Kahve', tur: 'isyeri', deger: 0, businessId: 'b6', sans: 10, stok: 50, aktif: true },
  { id: 'coin-25', ad: '', tur: 'coin', deger: 25, sans: 15, stok: null, aktif: true },
  { id: 'tekrar-1', ad: 'Tekrar dene', tur: 'tekrar', deger: 0, sans: 18, stok: null, aktif: true },
  { id: 'plus-1', ad: '', tur: 'plus-gunu', deger: 1, sans: 5, stok: null, aktif: true },
  { id: 'tatli', ad: 'Ücretsiz elmalı tatlı', kisa: 'Tatlı', tur: 'isyeri', deger: 0, businessId: 'b3', sans: 10, stok: 30, aktif: true },
  { id: 'kahvalti', ad: '2 kişilik serpme kahvaltı', kisa: 'Kahvaltı', tur: 'isyeri', deger: 0, businessId: 'b4', sans: 2, stok: 5, aktif: true },
  { id: 'tekrar-2', ad: 'Tekrar dene', tur: 'tekrar', deger: 0, sans: 18, stok: null, aktif: true },
];

export const varsayilanMagaza: MagazaUrunu[] = [
  { id: 'm-kahve', ad: 'Ücretsiz filtre kahve', businessId: 'b6', bedel: 150, stok: 30, gecerlilikGun: 14, aktif: true },
  { id: 'm-tatli', ad: 'Ücretsiz elmalı tatlı', businessId: 'b3', bedel: 200, stok: 20, gecerlilikGun: 14, aktif: true },
  { id: 'm-kahvalti', ad: '2 kişilik serpme kahvaltıda %50 indirim', businessId: 'b4', bedel: 600, stok: 5, gecerlilikGun: 30, aktif: true },
];

export const varsayilanAyarlar: Ayarlar = {
  surum: 1,
  fiyat: { plusAylik: 49.99, plusYillik: 399.99, plusDenemeGun: 7, proAylik: 299, proPlusAylik: 599, yillikIndirimYuzde: 20 },
  coin: { ad: 'KeePara', kisaAd: 'KeePara' },
  kazanim: {
    kayit: 100,
    gunlukGiris: 5,
    kampanya: 20,
    kampanyaGunluk: 3,
    kampanyaAyniIsyeriGunluk: 1,
    yorum: 25,
    haritaFoto: 15,
    haritaHaftalik: 3,
    instagramHikaye: 20,
    instagramHaftalik: 1,
    davetEden: 50,
    davetEdilen: 50,
    davetAylik: 10,
    haftalikSeri: 30,
    yeniIlce: 25,
    plusCarpan: 1.5,
    plusAylikHediye: 100,
  },
  plus: { ozelKampanya: true, erkenErisim: true, erkenSaat: 24 },
  oyun: { acik: true, seviyeler: varsayilanSeviyeler, gorevler: varsayilanGorevler },
  fotograf: { demoGorseller: true },
  cekilis: {
    acik: false,
    liste: [
      {
        id: 'ck-ornek',
        ad: 'Ocak çekilişi',
        odul: 'Harşena Kahvaltı Evi’nde 2 kişilik serpme kahvaltı',
        businessId: 'b4',
        biletBedeli: 50,
        kisiBasiEnFazla: 5,
        kazananSayisi: 3,
        satisBitis: '2027-01-28',
        cekilisTarihi: '2027-01-31',
        izinNo: '',
        izinTarihi: '',
        kosullar: '18 yaşından büyük keskee kullanıcıları katılabilir. Biletler yalnızca KeePara ile alınır; KeePara parayla satılmaz. Kazananlar uygulamada ve e-postayla duyurulur. Ödül başkasına devredilemez, paraya çevrilemez.',
        durum: 'taslak',
      },
    ],
  },
  keepara: { instagramHesabi: '@keskee', paylasimLinki: '' },
  magaza: varsayilanMagaza,
  bolgeler: {},
  yayin: {},
  varsayilanKeskeeYuzde: 50,
  kurucu: { kontenjan: 50, ucretsizProAy: 1 },
  cark: { ucretsizGunluk: 1, plusGunluk: 2, coinleEkHak: true, ekHakBedeli: 50, oduller: varsayilanOduller },
  isletmeler: {},
};

/** Kayıtlı ayarı varsayılanlarla birleştirir: yeni eklenen alanlar eski kayıtta eksik kalmasın. */
export function birlestir(kayitli: Partial<Ayarlar> | null | undefined): Ayarlar {
  const v = varsayilanAyarlar;
  if (!kayitli) return v;
  return {
    surum: 1,
    fiyat: { ...v.fiyat, ...kayitli.fiyat },
    coin: { ...v.coin, ...kayitli.coin },
    kazanim: { ...v.kazanim, ...kayitli.kazanim },
    plus: { ...v.plus, ...kayitli.plus },
    oyun: { ...v.oyun, ...kayitli.oyun },
    cekilis: { ...v.cekilis, ...kayitli.cekilis },
    fotograf: { ...v.fotograf, ...kayitli.fotograf },
    keepara: { ...v.keepara, ...kayitli.keepara },
    magaza: kayitli.magaza ?? v.magaza,
    bolgeler: kayitli.bolgeler ?? {},
    yayin: kayitli.yayin ?? {},
    varsayilanKeskeeYuzde: kayitli.varsayilanKeskeeYuzde ?? v.varsayilanKeskeeYuzde,
    kurucu: { ...v.kurucu, ...kayitli.kurucu },
    cark: { ...v.cark, ...kayitli.cark, oduller: kayitli.cark?.oduller ?? v.cark.oduller },
    isletmeler: kayitli.isletmeler ?? {},
  };
}

export function varsayilanIsletmeAyari(b?: Pick<Business, 'premium'>, a: Ayarlar = varsayilanAyarlar): IsletmeAyari {
  return {
    // Örnek veride "premium" işaretli işletmeler Pro sayılır.
    paket: b?.premium ? 'pro' : 'ucretsiz',
    odulBedeli: 'isyeri',
    dogrulama: 'qr',
    kurucuUye: false,
    ucretsizProAy: a.kurucu.ucretsizProAy,
    maviTikKapali: false,
  };
}

/* ---------- Tarih ve biçim ---------- */

/** Yerel tarih, YYYY-MM-DD. */
export function gunAnahtari(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const ayAnahtari = (d = new Date()) => gunAnahtari(d).slice(0, 7);

export function gunEkle(gun: number, d = new Date()) {
  const x = new Date(d);
  x.setDate(x.getDate() + gun);
  return x;
}

export function ayEkle(ay: number, d = new Date()) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + ay);
  return x;
}

/** 49.99 → "49,99 TL", 299 → "299 TL". */
export function tl(n: number) {
  const s = Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',');
  return `${s.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} TL`;
}

/** 12.5 → "12,5" (yüzde gösterimi). */
export const formatYuzde = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/** "1,5" ya da "1.5" gibi yazılan sayıyı okur; okunamazsa NaN. */
export function sayiOku(s: string) {
  const t = s.trim().replace(/\s/g, '').replace(',', '.');
  return t === '' ? NaN : Number(t);
}

/** Sayıyı Türkçe ondalıkla yazar (form alanları için). */
export const sayiYaz = (n: number | undefined | null) => (n == null || Number.isNaN(n) ? '' : String(n).replace('.', ','));

/* ---------- Fiyat hesapları ---------- */

export function paketAylik(a: Ayarlar, p: Paket) {
  return p === 'pro' ? a.fiyat.proAylik : p === 'pro-plus' ? a.fiyat.proPlusAylik : 0;
}

/** Yıllık ödemede toplam (indirimli), kuruşa yuvarlanmış. */
export function paketYillik(a: Ayarlar, p: Paket) {
  return Math.round(paketAylik(a, p) * 12 * (1 - a.fiyat.yillikIndirimYuzde / 100) * 100) / 100;
}

/** Plus yıllık planın aylık plana göre tasarruf yüzdesi. */
export function plusYillikTasarruf(a: Ayarlar) {
  const tam = a.fiyat.plusAylik * 12;
  return tam > 0 ? Math.max(0, Math.round((1 - a.fiyat.plusYillik / tam) * 100)) : 0;
}

/* ---------- Coin ---------- */

/** "120 keskee coin" */
export const coinYaz = (a: Ayarlar, n: number) => `${n.toLocaleString('tr-TR')} ${a.coin.ad}`;

/* ---------- Çekiliş ---------- */

export const tarihGecerli = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** MPİ izin numarası ve tarihi girilmiş mi. */
export const izinVar = (c: Cekilis) => c.izinNo.trim().length > 0 && tarihGecerli(c.izinTarihi);

/** Yayına almayı engelleyen eksikler. */
export function cekilisHatalari(c: Cekilis): string[] {
  const h: string[] = [];
  if (!c.ad.trim()) h.push('Çekilişe bir ad verin.');
  if (!c.odul.trim()) h.push('Ödülü yazın.');
  if (!(c.biletBedeli > 0)) h.push('Bilet bedeli 0’dan büyük olmalı.');
  if (!(c.kazananSayisi >= 1)) h.push('En az 1 kazanan olmalı.');
  if (!tarihGecerli(c.satisBitis) || !tarihGecerli(c.cekilisTarihi)) h.push('Tarihleri YYYY-AA-GG biçiminde yazın.');
  else if (c.cekilisTarihi < c.satisBitis) h.push('Çekiliş günü satış bitişinden önce olamaz.');
  if (!izinVar(c)) h.push('Milli Piyango İdaresi izin sayısı ve tarihi girilmeden yayına alınamaz.');
  if (c.kosullar.trim().length < 20) h.push('Katılım koşullarını yazın.');
  return h;
}

/** Müşteri bu çekilişi görür mü: genel anahtar açık, izin girilmiş, yayında ya da sonuçlanmış. */
export const cekilisGorunur = (a: Ayarlar, c: Cekilis) => a.cekilis.acik && izinVar(c) && (c.durum === 'yayinda' || c.durum === 'bitti');

/** Bilet satışı açık mı. */
export const biletSatisiAcik = (c: Cekilis, simdi = new Date()) => c.durum === 'yayinda' && gunAnahtari(simdi) <= c.satisBitis;

/* ---------- Bölge yayını ---------- */

/**
 * Bölge müşterilere açık mı. Varsayılan: yalnızca Amasya yayında, ilçeler ilini izler. İl kapalıysa
 * bütün ilçeleri kapalıdır; il yeniden açılınca ilçelerin kendi kararı korunur.
 */
export function bolgeYayinda(a: Pick<Ayarlar, 'yayin'>, ilId: string, ilceId?: string) {
  const il = a.yayin[ilId] ?? ilId === 'amasya';
  return il && (!ilceId || (a.yayin[ilceId] ?? true));
}

/* ---------- Bölgesel kazanım ---------- */

export const bolgeselKazanimlar: { k: BolgeselKazanim; ad: string }[] = [
  { k: 'gunlukGiris', ad: 'Günlük giriş' },
  { k: 'kampanya', ad: 'Kampanya kullanımı' },
  { k: 'yorum', ad: 'Google Haritalar yorumu' },
  { k: 'haritaFoto', ad: 'Yoruma fotoğraf ekleme' },
  { k: 'instagramHikaye', ad: 'Instagram hikayesi' },
  { k: 'davetEden', ad: 'Davet eden' },
  { k: 'davetEdilen', ad: 'Davet edilen' },
  { k: 'yeniIlce', ad: 'Yeni ilçe keşfi' },
];

/**
 * Bölgede geçerli kazanım miktarları: Türkiye geneli ← il ← ilçe (alttaki yazılmışsa üsttekini ezer).
 * Bölge verilmezse Türkiye geneli.
 */
export function bolgeKazanimi(a: Ayarlar, ilId?: string, ilceId?: string): Ayarlar['kazanim'] {
  return { ...a.kazanim, ...(ilId ? a.bolgeler[ilId]?.kazanim : undefined), ...(ilceId ? a.bolgeler[ilceId]?.kazanim : undefined) };
}

/** Bir miktarın nereden geldiği (yönetici ekranında "il ayarından" gibi göstermek için). */
export function kazanimKaynagi(a: Ayarlar, k: BolgeselKazanim, ilId?: string, ilceId?: string): 'ilce' | 'il' | 'turkiye' {
  if (ilceId && a.bolgeler[ilceId]?.kazanim[k] != null) return 'ilce';
  if (ilId && a.bolgeler[ilId]?.kazanim[k] != null) return 'il';
  return 'turkiye';
}

/** Bölgede özel (üstten farklı yazılmış) kaç miktar var. */
export const ozelMiktarSayisi = (a: Ayarlar, bolgeId: string) => Object.keys(a.bolgeler[bolgeId]?.kazanim ?? {}).length;

/* ---------- Çark ---------- */

export const odulTuruEtiketi: Record<OdulTuru, string> = {
  coin: 'Coin',
  'plus-gunu': 'Plus günü',
  isyeri: 'İşyeri ödülü',
  tekrar: 'Tekrar dene',
};

/** Ödülün okunur adı; coin adı değişince coin ödüllerinin adı da değişir. */
export function odulAdi(a: Ayarlar, o: CarkOdulu) {
  if (o.tur === 'coin') return o.ad.trim() || coinYaz(a, o.deger);
  if (o.tur === 'plus-gunu') return o.ad.trim() || `${o.deger} gün keskee Plus`;
  if (o.tur === 'tekrar') return o.ad.trim() || 'Tekrar dene';
  return o.ad.trim() || 'İşyeri ödülü';
}

/** Çarkın üstündeki kısa yazı. */
export function odulKisa(a: Ayarlar, o: CarkOdulu) {
  if (o.kisa?.trim()) return o.kisa.trim();
  if (o.tur === 'coin') return `${o.deger} ${a.coin.kisaAd}`;
  if (o.tur === 'plus-gunu') return `${o.deger}g Plus`;
  if (o.tur === 'tekrar') return 'Tekrar';
  return o.ad.trim().split(' ').slice(-1)[0] || 'Ödül';
}

/** Çark bugün açık mı (başlangıç / bitiş tarihine göre). */
export function carkAcik(a: Ayarlar, simdi = new Date()) {
  const g = gunAnahtari(simdi);
  return (!a.cark.baslangic || a.cark.baslangic <= g) && (!a.cark.bitis || g <= a.cark.bitis);
}

/** Kullanıcının bugünkü toplam ücretsiz çevirme hakkı. */
export const gunlukHak = (a: Ayarlar, plus: boolean) => (plus ? a.cark.plusGunluk : a.cark.ucretsizGunluk);

const yakin = (x: number, y: number) => Math.abs(x - y) < 0.01;

export const sansToplami = (oduller: CarkOdulu[]) =>
  Math.round(oduller.filter((o) => o.aktif).reduce((t, o) => t + (Number.isFinite(o.sans) ? o.sans : 0), 0) * 100) / 100;

/** Kaydetmeyi engelleyen hatalar; boş dizi = kaydedilebilir. */
export function carkHatalari(oduller: CarkOdulu[], cark?: Pick<Ayarlar['cark'], 'baslangic' | 'bitis'>): string[] {
  const h: string[] = [];
  const aktif = oduller.filter((o) => o.aktif);
  if (aktif.length < 2) h.push('Çarkta en az 2 aktif ödül olmalı.');
  const toplam = sansToplami(oduller);
  if (!yakin(toplam, 100)) h.push(`Aktif ödüllerin çıkma şansları toplamı %100 olmalı (şu an %${toplam.toString().replace('.', ',')}).`);
  for (const o of oduller) {
    const ad = o.ad.trim() || odulTuruEtiketi[o.tur];
    if (!Number.isFinite(o.sans) || o.sans < 0 || o.sans > 100) h.push(`${ad}: şans 0 ile 100 arasında olmalı.`);
    if ((o.tur === 'coin' || o.tur === 'plus-gunu') && !(o.deger > 0)) h.push(`${ad}: değer 0'dan büyük olmalı.`);
    if (o.tur === 'isyeri' && !o.businessId) h.push(`${ad}: ödülün verileceği işletmeyi seçin.`);
    if (o.tur === 'isyeri' && !o.ad.trim()) h.push('İşyeri ödülüne bir ad yazın.');
    if (o.stok != null && (!Number.isInteger(o.stok) || o.stok < 0)) h.push(`${ad}: stok boş (sınırsız) ya da 0 veya daha büyük tam sayı olmalı.`);
  }
  if (aktif.length > 0 && !aktif.some((o) => o.tur === 'tekrar'))
    h.push('Stoku biten ödüllerin payının kayabilmesi için aktif bir "Tekrar dene" dilimi olmalı.');
  if (cark?.baslangic && cark?.bitis && cark.baslangic > cark.bitis) h.push('Çarkın bitiş tarihi başlangıçtan önce olamaz.');
  return h;
}

/**
 * Çarkta görünen dilimler ve gerçek çıkma şansları. Stoku biten ödülün payı aktif "tekrar dene"
 * dilimlerine eşit bölünerek kayar; ekranda gösterilen şans bu hesaptır.
 */
export function etkinDilimler(a: Ayarlar): { odul: CarkOdulu; sans: number; tukendi: boolean }[] {
  const aktif = a.cark.oduller.filter((o) => o.aktif);
  const tukenen = aktif.filter((o) => o.stok === 0 && o.tur !== 'tekrar');
  const kayan = tukenen.reduce((t, o) => t + o.sans, 0);
  const tekrarlar = aktif.filter((o) => o.tur === 'tekrar');
  return aktif.map((o) => {
    const tukendi = tukenen.includes(o);
    let sans = tukendi ? 0 : o.sans;
    if (o.tur === 'tekrar' && tekrarlar.length) sans += kayan / tekrarlar.length;
    return { odul: o, sans: Math.round(sans * 100) / 100, tukendi };
  });
}

/** Gerçek şanslara göre bir dilim seçer (dilim sırası). */
export function dilimSec(dilimler: { sans: number }[], rastgele = Math.random()) {
  const toplam = dilimler.reduce((t, d) => t + d.sans, 0);
  if (toplam <= 0) return 0;
  let r = rastgele * toplam;
  for (let i = 0; i < dilimler.length; i++) {
    r -= dilimler[i].sans;
    if (r < 0) return i;
  }
  return dilimler.length - 1;
}

/* ---------- İşletme paketi ve mavi tik ---------- */

export const paketAdi: Record<Paket, string> = { ucretsiz: 'Ücretsiz', pro: 'Pro', 'pro-plus': 'Pro Plus' };

/** Kurucu üyenin ücretsiz Pro süresi dahil, bugün geçerli paket. */
export function etkinPaket(i: IsletmeAyari, simdi = new Date()): Paket {
  const g = gunAnahtari(simdi);
  if (i.paket !== 'ucretsiz' && (!i.paketBitis || g <= i.paketBitis)) return i.paket;
  if (i.kurucuUye && i.kurucuBitis && g <= i.kurucuBitis) return 'pro';
  return 'ucretsiz';
}

/** Ortak modda keskee'nin payı; işyeri modunda 0. */
export const keskeePayi = (a: Ayarlar, i: IsletmeAyari) => (i.odulBedeli === 'ortak' ? (i.keskeeYuzde ?? a.varsayilanKeskeeYuzde) : 0);

/**
 * Mavi tik kuralı: paket Pro veya Pro Plus VE vergi levhası onaylı VE yönetici kapatmamış.
 * Eksik koşullar da döner (işletme ekranında "neden yok" göstermek için).
 */
export function maviTik(i: IsletmeAyari, vergiOnayli: boolean, simdi = new Date()) {
  const paketTamam = etkinPaket(i, simdi) !== 'ucretsiz';
  return {
    var: paketTamam && vergiOnayli && !i.maviTikKapali,
    paketTamam,
    vergiOnayli,
    kapali: i.maviTikKapali,
  };
}
