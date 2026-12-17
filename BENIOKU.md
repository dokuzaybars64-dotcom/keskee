# keskee

Amasya merkez ve 6 ilçedeki kafe, restoran ve diğer iş yerlerinin kampanyalarını gösteren uygulama.
Expo (SDK 58) ile tek kod: iOS, Android ve web. Tasarım SİPİNDEN tasarım sisteminden gelir (`src/theme/sipinden-tema.json`).

## Çalıştırma

```bash
npm install
npx expo start        # telefonda Expo Go ile QR kodu okutun
npx expo start --web  # tarayıcıda açar
```

## Bu sürümde olanlar

- Ana sayfa: ilçe ve kategori seçimi, öne çıkan kampanyalar, kafe ve restoran kartları, yakında bitenler
- Kampanya listesi: arama, ilçe ve kategori süzgeci (`/kampanyalar?ilce=merzifon`)
- İşletme detayı: fotoğraf galerisi, kampanyalar, adres, telefon, haritada aç, favorilere ekle
- Müşteri girişi ve kayıt (KVKK onayıyla), Hesabım ve favoriler
- Üye iş yeri girişi, iş yeri başvuru formu, iş yeri paneli, yeni kampanya formu (onaya gönderilir)

## Geçici olanlar

- **Veri örnektir** (`src/data/ornek.ts`): işletme adları uydurmadır. Ekranlar yalnızca `src/data/index.ts` fonksiyonlarını kullanır; Supabase bağlanınca yalnızca o dosyanın içi değişir.
- **Giriş gerçek değildir** (`src/lib/auth.tsx`): her e-posta ve 6+ karakterli şifre kabul edilir; oturum ve favoriler telefonda saklanır, çıkışta silinir.
- **Fotoğraflar renkli kutudur** (`src/components/photo-box.tsx`): oranlar kart 4:3, kapak 16:9.
- Başvuru ve yeni kampanya formları doğrulama yapar ama kayıt etmez.

## Klasörler

- `src/app` ekranlar (Expo Router; her dosya bir sayfa)
- `src/components` düğme, çip, rozet, kart, form alanı
- `src/theme` renkler (SİPİNDEN tasarım sisteminden), yazı stilleri, boşluk, köşe, gölge
- `src/data` veri tipleri, örnek veri, veri erişim fonksiyonları
