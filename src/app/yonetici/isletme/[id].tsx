import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Anahtar, Kutu, SayiAlani, Satir, SecimGrubu } from '@/components/ekosistem/form';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { formatDate } from '@/data';
import { ayEkle, etkinPaket, gunAnahtari, keskeePayi, maviTik, paketAdi, type DogrulamaModu, type OdulBedeliModu, type Paket } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useYonetilenIsletme } from '@/ekosistem/isletme-listesi';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { space, useColors } from '@/theme';

const paketler: { id: Paket; ad: string }[] = [
  { id: 'ucretsiz', ad: 'Ücretsiz' },
  { id: 'pro', ad: 'Pro' },
  { id: 'pro-plus', ad: 'Pro Plus' },
];

/** Yönetici: tek işletmenin ayarları. Değişiklik hemen kaydedilir. */
export default function IsletmeAyari() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { ayarlar, isletmeAyari, isletmeGuncelle } = useAyarlar();
  const isletme = useYonetilenIsletme(id);
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  if (!isletme)
    return (
      <Screen>
        <Text>İşletme bulunamadı.</Text>
      </Screen>
    );

  const ayar = isletmeAyari(id);
  const paket = etkinPaket(ayar);
  const tik = maviTik(ayar, isletme.vergiOnayli);
  const pay = keskeePayi(ayarlar, ayar);
  const guncelle = (p: Parameters<typeof isletmeGuncelle>[1]) => {
    isletmeGuncelle(id, p);
    haptics.selection();
  };
  const kurucuSayisi = Object.entries(ayarlar.isletmeler).filter(([k, i]) => i.kurucuUye && k !== id).length;

  const kurucuYap = (v: boolean) => {
    if (!v) return guncelle({ kurucuUye: false, kurucuBitis: undefined });
    if (kurucuSayisi >= ayarlar.kurucu.kontenjan) {
      Alert.alert('Kontenjan dolu', `Kurucu üye kontenjanı ${ayarlar.kurucu.kontenjan} işyeri. Genel ayarlardan artırabilirsiniz.`);
      return;
    }
    guncelle({ kurucuUye: true, kurucuBitis: gunAnahtari(ayEkle(ayar.ucretsizProAy)) });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: isletme.ad }} />
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{isletme.ad}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[1] }}>
          <Badge label={`Geçerli paket: ${paketAdi[paket]}`} tone={paket === 'ucretsiz' ? 'neutral' : 'gold'} />
          <Badge label={tik.var ? 'Mavi tik görünüyor' : 'Mavi tik yok'} tone={tik.var ? 'info' : 'neutral'} />
        </View>
      </View>

      <Section title="Paket">
        <Kutu>
          <SecimGrubu secenekler={paketler} deger={ayar.paket} onChange={(p) => guncelle({ paket: p, paketBitis: undefined })} />
          {ayar.paketBitis ? <Satir k="Paket bitişi" v={formatDate(ayar.paketBitis)} /> : null}
          <Text variant="caption" color="inkMuted">
            İşletme uygulama içinden paket aldığında burası da değişir. Yönetici seçimi süresizdir.
          </Text>
        </Kutu>
      </Section>

      <Section title="Mavi tik">
        <Kutu>
          <Kosul tamam={tik.paketTamam} metin="Paket Pro veya Pro Plus" />
          <Kosul tamam={tik.vergiOnayli} metin="Vergi levhası onaylı" />
          <Kosul tamam={!tik.kapali} metin="Yönetici kapatmamış" />
          <Anahtar etiket="Mavi tiki elle kapat" aciklama="Koşullar sağlansa bile mavi tik gösterilmez." deger={ayar.maviTikKapali} onChange={(v) => guncelle({ maviTikKapali: v })} />
        </Kutu>
      </Section>

      <Section title="Kurucu üye">
        <Kutu>
          <Anahtar
            etiket="Kurucu üye rozeti"
            aciklama={`İlk ${ayarlar.kurucu.kontenjan} işyerine rozet ve ücretsiz Pro süresi. Şu an ${kurucuSayisi + (ayar.kurucuUye ? 1 : 0)} kurucu üye var.`}
            deger={ayar.kurucuUye}
            onChange={kurucuYap}
          />
          <SayiAlani
            etiket="Ücretsiz Pro süresi"
            birim="ay"
            tamSayi
            deger={ayar.ucretsizProAy}
            onCommit={(n) => n != null && guncelle({ ucretsizProAy: n, ...(ayar.kurucuUye ? { kurucuBitis: gunAnahtari(ayEkle(n)) } : {}) })}
          />
          {ayar.kurucuUye && ayar.kurucuBitis ? <Satir k="Ücretsiz Pro bitişi" v={formatDate(ayar.kurucuBitis)} /> : null}
        </Kutu>
      </Section>

      <Section title="Ödül bedeli">
        <Kutu>
          <SecimGrubu<OdulBedeliModu>
            secenekler={[
              { id: 'isyeri', ad: 'İşyeri karşılar' },
              { id: 'ortak', ad: 'Ortak (keskee + işyeri)' },
            ]}
            deger={ayar.odulBedeli}
            onChange={(v) => guncelle({ odulBedeli: v })}
          />
          {ayar.odulBedeli === 'ortak' ? (
            <>
              <SayiAlani
                etiket="keskee payı"
                birim="%"
                max={100}
                bosOlabilir
                placeholder={`Boş: varsayılan %${ayarlar.varsayilanKeskeeYuzde}`}
                deger={ayar.keskeeYuzde}
                onCommit={(n) => guncelle({ keskeeYuzde: n ?? undefined })}
              />
              <Satir k="Paylaşım" v={`keskee %${pay} · işyeri %${100 - pay}`} />
            </>
          ) : (
            <Text variant="caption" color="inkMuted">
              Çarktan ya da coin ile kazanılan bu işyerinin ödüllerinin bedelini işyeri karşılar.
            </Text>
          )}
        </Kutu>
      </Section>

      <Section title="Kampanya kullanım doğrulaması">
        <Kutu>
          <SecimGrubu<DogrulamaModu>
            secenekler={[
              { id: 'qr', ad: 'Yalnızca QR' },
              { id: 'qr-kod', ad: 'QR + müşterinin tek kullanımlık kodu' },
            ]}
            deger={ayar.dogrulama}
            onChange={(v) => guncelle({ dogrulama: v })}
          />
          <Text variant="caption" color="inkMuted">
            {ayar.dogrulama === 'qr'
              ? 'Müşteri kasadaki işyeri QR kodunu okutur.'
              : 'Müşteri QR kodu okutur, ayrıca ekranındaki tek kullanımlık kodu kasiyere söyler.'}
          </Text>
        </Kutu>
      </Section>

      {isletme.slug ? (
        <Button
          title="Mekan sayfasını görüntüle"
          variant="outline"
          onPress={() => router.push({ pathname: '/isletme/[slug]', params: { slug: isletme.slug! } })}
        />
      ) : null}
      <View style={{ height: 1, backgroundColor: c.line }} />
    </Screen>
  );
}

function Kosul({ tamam, metin }: { tamam: boolean; metin: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
      <Badge label={tamam ? 'Tamam' : 'Eksik'} tone={tamam ? 'success' : 'warning'} />
      <Text variant="bodySm">{metin}</Text>
    </View>
  );
}
