import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Anahtar, Kutu, SayiAlani, Satir } from '@/components/ekosistem/form';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { paketYillik, plusYillikTasarruf, tl, type Ayarlar } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme';

const coinAdaylari = ['keskee coin', 'kee para', 'kespara', 'keskee puan'];

/** Yönetici: fiyatlar, coin adı ve kazanma kuralları, ortak ödül paylaşımı, çark hakları. Değişiklik hemen kaydedilir. */
export default function GenelAyarlar() {
  const { user } = useAuth();
  const { ayarlar: a, guncelle, sifirla } = useAyarlar();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const fiyat = (k: keyof Ayarlar['fiyat']) => (n: number | null) => n != null && guncelle((x) => ({ ...x, fiyat: { ...x.fiyat, [k]: n } }));
  const kazanim = (k: keyof Ayarlar['kazanim']) => (n: number | null) => n != null && guncelle((x) => ({ ...x, kazanim: { ...x.kazanim, [k]: n } }));
  const cark = (k: 'ucretsizGunluk' | 'plusGunluk' | 'ekHakBedeli') => (n: number | null) => n != null && guncelle((x) => ({ ...x, cark: { ...x.cark, [k]: n } }));

  return (
    <Screen>
      <Text color="inkMuted">Buradaki değerler uygulamanın her yerinde kullanılır. Bir alanı değiştirip klavyeyi kapattığında kaydedilir.</Text>

      <Section title="Fiyatlar" overline="ABONELİK VE PAKETLER">
        <Kutu>
          <Text variant="title3">keskee Plus (müşteri)</Text>
          <SayiAlani etiket="Aylık" birim="TL" deger={a.fiyat.plusAylik} onCommit={fiyat('plusAylik')} />
          <SayiAlani etiket="Yıllık" birim="TL" deger={a.fiyat.plusYillik} onCommit={fiyat('plusYillik')} />
          <SayiAlani etiket="Ücretsiz deneme" birim="gün" tamSayi deger={a.fiyat.plusDenemeGun} onCommit={fiyat('plusDenemeGun')} />
          <Text variant="caption" color="inkMuted">
            Yıllık plan aylığa göre %{plusYillikTasarruf(a)} tasarruf.
          </Text>
        </Kutu>
        <Kutu>
          <Text variant="title3">İşletme paketleri</Text>
          <SayiAlani etiket="Pro aylık" birim="TL" deger={a.fiyat.proAylik} onCommit={fiyat('proAylik')} />
          <SayiAlani etiket="Pro Plus aylık" birim="TL" deger={a.fiyat.proPlusAylik} onCommit={fiyat('proPlusAylik')} />
          <SayiAlani etiket="Yıllık ödemede indirim" birim="%" max={90} deger={a.fiyat.yillikIndirimYuzde} onCommit={fiyat('yillikIndirimYuzde')} />
          <Satir k="Pro yıllık" v={tl(paketYillik(a, 'pro'))} />
          <Satir k="Pro Plus yıllık" v={tl(paketYillik(a, 'pro-plus'))} />
        </Kutu>
      </Section>

      <Section title="Coin" overline="ÖDÜL PUANI">
        <Kutu>
          <CoinAdi />
          <Text variant="caption" color="inkMuted">
            Coin süresizdir, parayla satılmaz ve başka hesaba aktarılmaz. Ad değişince uygulamadaki tüm coin yazıları değişir.
          </Text>
        </Kutu>
        <Kutu>
          <Text variant="title3">Kazanma kuralları</Text>
          <SayiAlani etiket="Kayıt hediyesi" tamSayi deger={a.kazanim.kayit} onCommit={kazanim('kayit')} />
          <SayiAlani etiket="Kampanya kullanımı" tamSayi deger={a.kazanim.kampanya} onCommit={kazanim('kampanya')} />
          <SayiAlani etiket="Kampanyadan günde en fazla" birim="kez" tamSayi deger={a.kazanim.kampanyaGunluk} onCommit={kazanim('kampanyaGunluk')} />
          <SayiAlani etiket="Aynı işyerinden günde en fazla" birim="kez" tamSayi deger={a.kazanim.kampanyaAyniIsyeriGunluk} onCommit={kazanim('kampanyaAyniIsyeriGunluk')} />
          <SayiAlani etiket="Yorum" tamSayi deger={a.kazanim.yorum} onCommit={kazanim('yorum')} />
          <SayiAlani etiket="Davet eden" tamSayi deger={a.kazanim.davetEden} onCommit={kazanim('davetEden')} />
          <SayiAlani etiket="Davet edilen" tamSayi deger={a.kazanim.davetEdilen} onCommit={kazanim('davetEdilen')} />
          <SayiAlani etiket="Davetten ayda en fazla" birim="kez" tamSayi deger={a.kazanim.davetAylik} onCommit={kazanim('davetAylik')} />
          <SayiAlani etiket="Haftalık seri" tamSayi deger={a.kazanim.haftalikSeri} onCommit={kazanim('haftalikSeri')} />
          <SayiAlani etiket="Yeni ilçe keşfi" tamSayi deger={a.kazanim.yeniIlce} onCommit={kazanim('yeniIlce')} />
          <SayiAlani etiket="Plus kazanım çarpanı" birim="x" min={1} max={10} deger={a.kazanim.plusCarpan} onCommit={kazanim('plusCarpan')} />
          <SayiAlani etiket="Plus aylık hediye" tamSayi deger={a.kazanim.plusAylikHediye} onCommit={kazanim('plusAylikHediye')} />
        </Kutu>
      </Section>

      <Section title="Ortak ödül paylaşımı" overline="İŞYERİ ÖDÜLLERİ">
        <Kutu>
          <SayiAlani
            etiket="Varsayılan keskee payı"
            birim="%"
            max={100}
            deger={a.varsayilanKeskeeYuzde}
            onCommit={(n) => n != null && guncelle((x) => ({ ...x, varsayilanKeskeeYuzde: n }))}
          />
          <Satir k="Bu durumda işyeri payı" v={`%${100 - a.varsayilanKeskeeYuzde}`} />
          <Text variant="caption" color="inkMuted">
            Yalnızca bedeli “ortak” karşılanan işletmelerde geçerli. Her işletme için İşletme ayarlarından ayrı oran verilebilir.
          </Text>
        </Kutu>
      </Section>

      <Section title="Çark hakları" overline="ÇARK">
        <Kutu>
          <SayiAlani etiket="Ücretsiz kullanıcıya günde" birim="hak" tamSayi deger={a.cark.ucretsizGunluk} onCommit={cark('ucretsizGunluk')} />
          <SayiAlani etiket="Plus üyesine günde" birim="hak" tamSayi deger={a.cark.plusGunluk} onCommit={cark('plusGunluk')} />
          <Anahtar
            etiket="Coin ile ek hak"
            aciklama="Haklarını bitiren kullanıcı coin harcayarak ek çevirme hakkı alabilir. Çark parayla çevrilmez."
            deger={a.cark.coinleEkHak}
            onChange={(v) => guncelle((x) => ({ ...x, cark: { ...x.cark, coinleEkHak: v } }))}
          />
          {a.cark.coinleEkHak ? <SayiAlani etiket="Ek hak bedeli" birim={a.coin.ad} tamSayi min={1} deger={a.cark.ekHakBedeli} onCommit={cark('ekHakBedeli')} /> : null}
        </Kutu>
      </Section>

      <Section title="Kurucu üye programı" overline="İŞLETMELER">
        <Kutu>
          <SayiAlani etiket="Kontenjan" birim="işyeri" tamSayi deger={a.kurucu.kontenjan} onCommit={(n) => n != null && guncelle((x) => ({ ...x, kurucu: { ...x.kurucu, kontenjan: n } }))} />
          <SayiAlani etiket="Varsayılan ücretsiz Pro" birim="ay" tamSayi deger={a.kurucu.ucretsizProAy} onCommit={(n) => n != null && guncelle((x) => ({ ...x, kurucu: { ...x.kurucu, ucretsizProAy: n } }))} />
        </Kutu>
      </Section>

      <Button
        title="Tüm ayarları varsayılana döndür"
        variant="text"
        onPress={() =>
          Alert.alert('Varsayılana döndür', 'Fiyatlar, coin, çark ve işletme ayarlarının hepsi ilk değerlerine döner.', [
            { text: 'Vazgeç', style: 'cancel' },
            {
              text: 'Döndür',
              style: 'destructive',
              onPress: () => {
                sifirla();
                haptics.success();
              },
            },
          ])
        }
      />
    </Screen>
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
