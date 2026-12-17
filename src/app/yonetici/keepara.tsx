import { Redirect, router, Stack, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Kutu, SayiAlani } from '@/components/ekosistem/form';
import { OnizlemeNotu } from '@/components/ekosistem/plan';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import type { Ayarlar } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { space } from '@/theme';

const coinAdaylari = ['KeePara', 'keskee coin', 'kee para', 'keskee puan'];

/**
 * Yönetici: KeePara ayarları. Burada Türkiye geneli miktarlar yazılır; bir il ya da ilçeye özel
 * miktar Bölgeler sayfasından verilir. Alan bırakılınca kaydedilir.
 */
export default function KeeParaAyarlari() {
  const { user } = useAuth();
  const { ayarlar: a, guncelle } = useAyarlar();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const k = a.kazanim;
  const kazanim = (x: keyof Ayarlar['kazanim']) => (n: number | null) => n != null && guncelle((s) => ({ ...s, kazanim: { ...s.kazanim, [x]: n } }));
  const coin = a.coin.ad;

  return (
    <Screen>
      <Stack.Screen options={{ title: coin }} />
      <Text color="inkMuted">
        Buradaki miktarlar Türkiye geneli içindir. Bir il ya da ilçede farklı miktar vermek için Bölgeler’i kullanın. Bir alanı değiştirip klavyeyi kapattığınızda kaydedilir; 0 yazmak o kazanımı kapatır.
      </Text>
      <Button title="İl / ilçeye özel miktarlar" variant="secondary" icon={{ ios: 'map', md: 'map' }} onPress={() => router.push('/yonetici/bolgeler' as Href)} />

      <Section title="Coin adı" overline="GÖRÜNEN AD">
        <Kutu>
          <CoinAdi />
          <Text variant="caption" color="inkMuted">
            Alt menüdeki sekmenin adı da budur. Coin süresizdir, parayla satılmaz ve başka hesaba aktarılmaz.
          </Text>
        </Kutu>
      </Section>

      <Section title="Google Haritalar" overline="EKRAN GÖRÜNTÜSÜ + ONAY">
        <Kutu>
          <SayiAlani etiket="Yorum yazma" birim={coin} tamSayi deger={k.yorum} onCommit={kazanim('yorum')} />
          <SayiAlani etiket="Yoruma fotoğraf ekleme (ek)" birim={coin} tamSayi deger={k.haritaFoto} onCommit={kazanim('haritaFoto')} />
          <SayiAlani etiket="Haftada en fazla" birim="gönderi" tamSayi deger={k.haritaHaftalik} onCommit={kazanim('haritaHaftalik')} />
          <Text variant="caption" color="inkMuted">
            Her işletmeden kişi başı bir kez kazanılır. Coin, siz “Gönderiler” sayfasında onaylayınca verilir.
          </Text>
        </Kutu>
      </Section>

      <Section title="Instagram hikayesi" overline="EKRAN GÖRÜNTÜSÜ + ONAY">
        <Kutu>
          <SayiAlani etiket="Hikayede paylaşma" birim={coin} tamSayi deger={k.instagramHikaye} onCommit={kazanim('instagramHikaye')} />
          <SayiAlani etiket="Haftada en fazla" birim="hikaye" tamSayi deger={k.instagramHaftalik} onCommit={kazanim('instagramHaftalik')} />
          <Paylasim />
        </Kutu>
      </Section>

      <Section title="Günlük ve kampanya" overline="OTOMATİK">
        <Kutu>
          <SayiAlani etiket="Günlük giriş" birim={coin} tamSayi deger={k.gunlukGiris} onCommit={kazanim('gunlukGiris')} />
          <SayiAlani etiket="7 gün art arda giriş (seri)" birim={coin} tamSayi deger={k.haftalikSeri} onCommit={kazanim('haftalikSeri')} />
          <SayiAlani etiket="Kampanya kullanımı (QR)" birim={coin} tamSayi deger={k.kampanya} onCommit={kazanim('kampanya')} />
          <SayiAlani etiket="Kampanyadan günde en fazla" birim="kez" tamSayi deger={k.kampanyaGunluk} onCommit={kazanim('kampanyaGunluk')} />
          <SayiAlani etiket="Aynı işyerinden günde en fazla" birim="kez" tamSayi deger={k.kampanyaAyniIsyeriGunluk} onCommit={kazanim('kampanyaAyniIsyeriGunluk')} />
        </Kutu>
      </Section>

      <Section title="Davet ve kayıt" overline="OTOMATİK">
        <Kutu>
          <SayiAlani etiket="Kayıt hediyesi" birim={coin} tamSayi deger={k.kayit} onCommit={kazanim('kayit')} />
          <SayiAlani etiket="Davet eden" birim={coin} tamSayi deger={k.davetEden} onCommit={kazanim('davetEden')} />
          <SayiAlani etiket="Davet edilen" birim={coin} tamSayi deger={k.davetEdilen} onCommit={kazanim('davetEdilen')} />
          <SayiAlani etiket="Davetten ayda en fazla" birim="kez" tamSayi deger={k.davetAylik} onCommit={kazanim('davetAylik')} />
          <SayiAlani etiket="Yeni ilçe keşfi" birim={coin} tamSayi deger={k.yeniIlce} onCommit={kazanim('yeniIlce')} />
        </Kutu>
      </Section>

      <Section title="keskee Plus" overline="ÜYE AYRICALIĞI">
        <Kutu>
          <SayiAlani etiket="Plus kazanım çarpanı" birim="x" min={1} max={10} deger={k.plusCarpan} onCommit={kazanim('plusCarpan')} />
          <SayiAlani etiket="Plus aylık hediye" birim={coin} tamSayi deger={k.plusAylikHediye} onCommit={kazanim('plusAylikHediye')} />
        </Kutu>
      </Section>

      <OnizlemeNotu metin="Sunucu bağlanana kadar gönderiler ve bakiyeler bu telefonda tutulur; onaylar aynı telefonda yapılır." />
    </Screen>
  );
}

function Paylasim() {
  const { ayarlar: a, guncelle } = useAyarlar();
  const [hesap, setHesap] = useState(a.keepara.instagramHesabi);
  const [link, setLink] = useState(a.keepara.paylasimLinki);
  const kaydet = () => {
    const h = hesap.trim();
    guncelle((s) => ({ ...s, keepara: { instagramHesabi: h ? (h.startsWith('@') ? h : `@${h}`) : s.keepara.instagramHesabi, paylasimLinki: link.trim() } }));
  };
  return (
    <View style={{ gap: space[3] }}>
      <TextField label="Etiketlenecek Instagram hesabı" value={hesap} onChangeText={setHesap} onBlur={kaydet} autoCapitalize="none" autoCorrect={false} />
      <TextField label="Paylaşılan uygulama bağlantısı (isteğe bağlı)" value={link} onChangeText={setLink} onBlur={kaydet} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://…" />
    </View>
  );
}

function CoinAdi() {
  const { ayarlar: a, guncelle } = useAyarlar();
  const [ad, setAd] = useState(a.coin.ad);
  const [kisa, setKisa] = useState(a.coin.kisaAd);
  const [onceki, setOnceki] = useState(a.coin);
  if (onceki !== a.coin) {
    setOnceki(a.coin);
    setAd(a.coin.ad);
    setKisa(a.coin.kisaAd);
  }
  const kaydet = (yeniAd = ad, yeniKisa = kisa) => {
    const x = yeniAd.trim();
    const k = yeniKisa.trim();
    if (!x || !k) return;
    guncelle((s) => ({ ...s, coin: { ad: x, kisaAd: k } }));
  };
  return (
    <View style={{ gap: space[3] }}>
      <TextField label="Görünen ad" value={ad} onChangeText={setAd} onBlur={() => kaydet()} error={ad.trim() ? undefined : 'Ad boş olamaz.'} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {coinAdaylari.map((x) => (
          <Chip
            key={x}
            label={x}
            selected={a.coin.ad === x}
            onPress={() => {
              const k = x.split(' ').slice(-1)[0];
              setAd(x);
              setKisa(k);
              kaydet(x, k);
            }}
          />
        ))}
      </View>
      <TextField label="Kısa ad (çark dilimlerinde)" value={kisa} onChangeText={setKisa} onBlur={() => kaydet()} error={kisa.trim() ? undefined : 'Kısa ad boş olamaz.'} />
    </View>
  );
}
