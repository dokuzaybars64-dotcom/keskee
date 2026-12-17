# keskee: kod haritası

Yeni iş alan önce bunu okur, sonra yalnızca ilgili dosyaları açar. İş bitince bu dosyayı günceller (aynı commit'te). 150 satırı geçmesin.

## Ne bu
Amasya ve ilçelerindeki kafe, restoran vb. kampanyalarını gösteren uygulama. Üç rol: müşteri, üye iş yeri, yönetici. Arayüz dili Türkçe; kod adları çoğunlukla Türkçe.

## Teknoloji ve komutlar
- Expo SDK 58, React Native 0.88, React 19, Expo Router (typed routes, React Compiler), TypeScript. Takma ad `@/` = `src/`.
- `npx expo start` (web: `npx expo start --web`), `npx tsc --noEmit`, `npx expo lint`. Bitti demeden tsc ve lint çalıştır.
- Paket eklerken `npx expo install <paket>`. Expo API'sine dokunmadan önce v58 dokümanına bak (bkz. AGENTS.md).
- `ios/`, `android/` elle yazılmaz; native ayar `app.json`. iOS imzasız IPA: `.github/workflows/ios-unsigned.yml`, `codemagic.yaml`.
- Git deposu bu klasör (`amasya/`), dal `main`. Üst klasör `keskee/` depo değil.
- Deneme girişleri `giris.tsx` içinde; yönetici: "Deneme yönetici girişi" ya da `yonetici@ornek.com`.

## Klasörler
- `src/app/` ekranlar (her dosya bir rota; kök Stack ve provider sırası `src/app/_layout.tsx`)
- `src/components/` ortak bileşenler; alt: `ekosistem/`, `isyeri/`, `yonetici/`, `cark/`
- `src/data/` veri tipleri, örnek veri, veri erişimi
- `src/ekosistem/` coin, ayarlar, cüzdan, oyun, çekiliş, fotoğraflar
- `src/lib/` auth, başvurular, bildirim, konum, QR, yardımcılar
- `src/theme/` SİPİNDEN tema (`sipinden-tema.json`) ve `useColors`, `space`, `radius`, `fonts`

## Ekranlar: müşteri
- `(tabs)/index.tsx` ana sayfa (ilçe/kategori, vitrin, KeePara şeridi)
- `(tabs)/cark/index.tsx` ödül çarkı (çarkın üstüne dokunmak da çevirir; `components/cark/carki.tsx` `onDokun`, kurallar Çevir düğmesiyle aynı)
- `(tabs)/favoriler/index.tsx` favoriler
- `(tabs)/keepara/index.tsx` bakiye, seri, kazanma yolları, mağaza; `keepara/gonder.tsx` ekran görüntüsüyle onaya gönderme
- `(tabs)/_layout.tsx` alt menü (web: `_layout.web.tsx`)
- `kampanyalar.tsx` liste + arama; `filtre.tsx` süzgeç sayfası; `kampanya/[id].tsx` kampanya detayı
- `isletme/[slug].tsx` mekan detayı; `kasa/[id].tsx` kasa QR bağlantısının açtığı ekran
- `giris.tsx` giriş/kayıt; `hesabim.tsx` hesap; `oduller.tsx` kuponlar; `plus.tsx` keskee Plus; `tanitim.tsx` ilk açılış

## Ekranlar: üye iş yeri
- `(isyeri)/panel/index.tsx` panel; `(isyeri)/kampanyalarim/index.tsx` kampanyalar; `(isyeri)/isletmem/index.tsx` işletme bilgisi
- `isyeri/kampanya-yeni.tsx` yeni kampanya; `isyeri/paketler.tsx` Ücretsiz/Pro/Pro Plus; `isyeri/qr.tsx` kasa QR'ı; `isyeri/fotograflar.tsx` fotoğraf yükleme

## Yönetici paneli (`src/app/yonetici/`)
- `index.tsx` ana sayfa: "Onay bekleyenler" + "Yönetim" kısayolları
- Onaylar: `basvurular.tsx` (+ detay `[id].tsx`), `kampanyalar.tsx`, `fotograflar.tsx`, `keepara-onaylari.tsx`
- Yönetim: `bolgeler.tsx` + `bolge/[il]/index.tsx` + `bolge/[il]/[ilce].tsx` (81 il, 973 ilçe, bölgeye özel miktar)
- `keepara.tsx` coin ayarları, `magaza.tsx`, `oyun.tsx` seviye/görev, `cekilis.tsx`, `cark.tsx` ödüller ve şanslar
- `isletmeler.tsx` + `isletme/[id].tsx` işletme bazında paket, mavi tik, kurucu üye; `ayarlar.tsx` genel ayarlar, fiyatlar

## Veri (`src/data/`)
- `index.ts` tek erişim katmanı (listCampaigns, listBusinesses, getBusiness, bugunGecerli, plusKilidi...). Ekranlar veriye buradan ulaşır.
- `ornek.ts` örnek işletme, kampanya, kategori, ilçe (uygulama ilçe kimlikleri `d1`..`d7`)
- `amasya-populer-mekanlar.json` üye olmayan popüler mekanlar; `mekan-fotolari.ts` + `assets/mekanlar/` demo görseller
- `turkiye.ts` il/ilçe listesi ve `uygulamaBolgesi(slug)` (uygulama ilçesi → il/ilçe kimliği)
- `types.ts` tipler

## Ekosistem (`src/ekosistem/`)
- `ayarlar.ts` TÜM ayar modeli, varsayılanlar, saf hesaplar (fiyat, coin kuralları, çark, paket, bölge, çekiliş). Yeni ayar buraya.
- `ayarlar-context.tsx` `useAyarlar()`, `useBolgeAcik()`; `depo.ts` kalıcı depo arayüzü ve `ANAHTAR` listesi
- KeePara/coin: `cuzdan.tsx` bakiye, hareketler, limitler, Plus, kuponlar, davet kodu (`useCuzdan`); `kanitlar.tsx` Haritalar/Instagram gönderileri; `magaza.ts` coin mağazası
- Seviye, görev, rozet (müşteri rozetleri): `oyun.ts` saf model + `ROZETLER`; arayüz `components/ekosistem/oyun.tsx`
- Premium: müşteri Plus'ı `cuzdan.tsx` + `plus.tsx`; işletme paketi `ayarlar.ts` (`etkinPaket`) + `lib/isletme-paketi.ts`
- `rozet.ts` işletme mavi tiki (paket + vergi levhası + yönetici); müşteri rozetleriyle karıştırma
- `cekilis.tsx` bilet ve çekim; `fotograflar.tsx` mekan fotoğrafları; `bolge.ts` bölge özetleri; `isletme-listesi.ts` yöneticinin işletme listesi

## lib (`src/lib/`)
`auth.tsx` geçici giriş + favoriler, `basvurular.tsx` iş yeri başvuruları, `kampanya-talepleri.tsx` iş yeri kampanyaları, `bildirim.tsx` yerel bildirim, `cark.tsx` çevirme, `kasa-qr.ts` QR kodu, `konum.ts` Yakınımda.

## Tasarım dili ("Yalıboyu", SİPİNDEN teması)
- Kırmızı `#E30A17`, yazı tipi Plus Jakarta Sans. Renk/boşluk/köşe hep `@/theme`'den; açık ve koyu tema desteklenir.
- Köşeler az yuvarlak (4/8/10/14). Kartlarda gölge yok, degrade örtü yok (temada `shadow`/`gradients` duruyor ama yeni işte kullanma).
- Fotoğrafın üstüne yazı yok, yazı altta. Büyük harfli kırmızı üst başlık (overline) yok.
- Seçili çip koyu (mürekkep) dolgu; kategori satırı altı çizili metin sekmesi; büyük rakamlar `numeral` stili.
- Kupon: solda büyük değer + kesik çizgi + çentik. Vitrinde eğik kırmızı değer damgası.
- Ana sayfada Amasya silueti (`components/amasya-cizgi.tsx`); fotoğrafsız mekanda elle çizilmiş simgeler (`kategori-cizimi.tsx`).
- Metin sade ve yerel ("Bitmeden yetiş"). Arayüz şablon / "yapay zeka işi" gibi durmasın.

## Alınmış kararlar
- Coin'in varsayılan adı KeePara (yöneticiden değişir, sekme adı da odur). Parayla satılmaz, süresiz, aktarılmaz.
- Haritalar yorumu/fotoğrafı ve Instagram hikayesi otomatik doğrulanamaz: ekran görüntüsü + yönetici onayı, işletme başına bir yorum, haftalık sınırlar.
- Fiyat, miktar, sınır, şans koda gömülmez; yönetici panelinden ayarlanır. Miktarlar Türkiye ← il ← ilçe olarak ezilir.
- Yönetici paneli tek sayfa olmaz, bölümlere ayrılır, karmaşık olmaz.
- Bölge yayını (668701e): varsayılan yalnızca Amasya yayında, kararlar `ayarlar.yayin`, hesap `ayarlar.ts` `bolgeYayinda`. İl kapalıysa tüm ilçeleri kapalı; il açılınca ilçenin kendi kararı korunur. Düğme/rozet ve kaldırma onayı `components/yonetici/bolge-yayin.tsx`.
- Müşteri ekranlarında yayın süzgeci `useBolgeAcik()` ile yapılır (`listCampaigns`/`listBusinesses` `acik` alanı; `campaignsOfBusiness` çağıran ekran kendisi süzer). Kullananlar: ana sayfa, favoriler, `kampanyalar`, `kampanya/[id]`, `isletme/[slug]`, `plus`, `hesabim`; "yakında" etiketi `location-picker`, `filtre`, `tanitim`. Yeni müşteri listesi de bunu kullanmalı.
- Çark ücretsiz; aktif ödül şansları toplamı %100.
- Çekiliş varsayılan kapalı, MPİ izin no ve tarihi olmadan açılmaz; uygulamadaki çekim yalnızca önizleme.
- Yayında yalnızca işletmenin yüklediği ve yöneticinin onayladığı fotoğraflar görünür (en az 1200 px, en çok 12). Google görselleri yalnızca demo ("Demo görselleri göster").
- Konum yalnızca "Yakınımda" açılınca istenir, saklanmaz, gönderilmez.

## Bilinen eksikler
- Sunucu yok. Giriş gerçek değil (şifre doğrulanmaz).
- Telefonda kalıcı (AsyncStorage, `depo.ts`): ayarlar, cüzdanlar, çekiliş, fotoğraflar, kanıtlar, oturum, tanıtım. Yönetici onayları yalnızca aynı telefonda görünür.
- Kalıcı DEĞİL (yalnızca bellekte): iş yeri başvuruları ve iş yerinin oluşturduğu kampanyalar.
- Ödeme yok: Plus ve paket satın alma önizleme. Push yok: yalnızca yerel bildirim.
- İşletme verisi yalnızca Amasya'da; diğer iller boş.
- İzinler: kamera (kasa QR) ve konum (Yakınımda) metinleri `app.json`'da. Yeni native paket/izin sonrası IPA yeniden derlenmeli.

## Açık işler
- 12 Supabase (hesap + Frankfurt projesi kullanıcıdan). Geçiş noktaları: `data/index.ts`, `ekosistem/depo.ts`, `lib/auth.tsx`.
- 13 gerçek push (Apple Developer, expo.dev, Android için Firebase).
- 14 gerçek uygulama içi satın alma (RevenueCat önerildi; App Store Connect, Play Console).
- 15 harita (Android için Google Maps API anahtarı).
- 16 check-in + fotoğraf "Akış" sekmesi (önce Supabase; KVKK taslağı avukat kontrolü bekliyor; önerilen varsayılan görünürlük "Arkadaşlarım").
- 1-11 numaralı iyileştirmeler yapıldı.
