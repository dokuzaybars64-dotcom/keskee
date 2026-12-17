import { Redirect } from 'expo-router';
import { Alert } from 'react-native';

import { Button } from '@/components/button';
import { Anahtar, Kutu, SayiAlani, Satir } from '@/components/ekosistem/form';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { paketYillik, plusYillikTasarruf, tl, type Ayarlar } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';

/** Yönetici: fiyatlar, ortak ödül paylaşımı, çark hakları, kurucu üye. Coin ayarları KeePara sayfasında. Değişiklik hemen kaydedilir. */
export default function GenelAyarlar() {
  const { user } = useAuth();
  const { ayarlar: a, guncelle, sifirla } = useAyarlar();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const fiyat = (k: keyof Ayarlar['fiyat']) => (n: number | null) => n != null && guncelle((x) => ({ ...x, fiyat: { ...x.fiyat, [k]: n } }));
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

      <Section title="Plus ayrıcalıkları" overline="İŞLETMELERİN SEÇEBİLECEĞİ">
        <Kutu>
          <Anahtar
            etiket="Plus’a özel kampanya"
            aciklama="İşletme yeni kampanyada “Yalnızca Plus üyeleri”ni seçebilir. Diğer kullanıcılar kampanyayı görür, kullanamaz."
            deger={a.plus.ozelKampanya}
            onChange={(v) => guncelle((x) => ({ ...x, plus: { ...x.plus, ozelKampanya: v } }))}
          />
          <Anahtar
            etiket="Erken erişim"
            aciklama="İşletme “Plus’a önce”yi seçebilir: Plus üyeleri hemen, herkes aşağıdaki süre sonra kullanır."
            deger={a.plus.erkenErisim}
            onChange={(v) => guncelle((x) => ({ ...x, plus: { ...x.plus, erkenErisim: v } }))}
          />
          {a.plus.erkenErisim ? (
            <SayiAlani etiket="Plus üyeleri ne kadar önce" birim="saat" tamSayi min={1} max={72} deger={a.plus.erkenSaat} onCommit={(n) => n != null && guncelle((x) => ({ ...x, plus: { ...x.plus, erkenSaat: n } }))} />
          ) : null}
          <Text variant="caption" color="inkMuted">
            Kapatmak yalnızca yeni kampanyaları etkiler; yayındaki kampanyalar seçildiği gibi kalır.
          </Text>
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
          Alert.alert('Varsayılana döndür', 'Fiyatlar, coin miktarları, bölge ayarları, mağaza, çark ve işletme ayarlarının hepsi ilk değerlerine döner.', [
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

