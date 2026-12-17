import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { CekilisKarti } from '@/components/ekosistem/cekilis-karti';
import { Anahtar, Kutu, SayiAlani, SecimGrubu } from '@/components/ekosistem/form';
import { IsletmeSecici } from '@/components/ekosistem/keepara';
import { Icon } from '@/components/icon';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { cekilisHatalari, izinVar, tarihGecerli, type Cekilis, type CekilisDurumu } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { adGizle, useCekilis } from '@/ekosistem/cekilis';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

const durumEtiketi: Record<CekilisDurumu, { label: string; tone: 'info' | 'success' | 'neutral' | 'danger' }> = {
  taslak: { label: 'Taslak', tone: 'info' },
  yayinda: { label: 'Yayında', tone: 'success' },
  bitti: { label: 'Çekildi', tone: 'neutral' },
  iptal: { label: 'İptal', tone: 'danger' },
};

/**
 * Yönetici: çekilişler. Genel anahtar varsayılan olarak kapalıdır ve her çekiliş Milli Piyango
 * İdaresi izin sayısı ve tarihi girilmeden yayına alınamaz. İkisi birden sağlanmadan müşteri
 * hiçbir çekilişi görmez.
 */
export default function CekilisYonetimi() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a, guncelle } = useAyarlar();
  const [acikId, setAcikId] = useState<string | undefined>();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const izinliVar = a.cekilis.liste.some((x) => izinVar(x));

  const anahtar = (v: boolean) => {
    if (!v) return guncelle((x) => ({ ...x, cekilis: { ...x.cekilis, acik: false } }));
    if (!izinliVar) return Alert.alert('Önce izin', 'Hiçbir çekilişte Milli Piyango İdaresi izin sayısı ve tarihi yok. İzin alınmadan çekiliş açılamaz.');
    Alert.alert(
      'Çekilişleri aç',
      'Çekilişler, Milli Piyango İdaresi izni olan ve yayına alınan çekilişlerle sınırlı olarak müşterilere görünecek. İzin yazısı elinizde mi ve koşullar izindekiyle aynı mı?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Evet, aç', onPress: () => guncelle((x) => ({ ...x, cekilis: { ...x.cekilis, acik: true } })) },
      ],
    );
  };

  const yeni = () => {
    const id = `ck-${Date.now()}`;
    guncelle((x) => ({
      ...x,
      cekilis: {
        ...x.cekilis,
        liste: [
          {
            id,
            ad: '',
            odul: '',
            biletBedeli: 50,
            kisiBasiEnFazla: 5,
            kazananSayisi: 1,
            satisBitis: '',
            cekilisTarihi: '',
            izinNo: '',
            izinTarihi: '',
            kosullar: '18 yaşından büyük keskee kullanıcıları katılabilir. Biletler yalnızca coin ile alınır; coin parayla satılmaz. Kazananlar uygulamada duyurulur. Ödül başkasına devredilemez, paraya çevrilemez.',
            durum: 'taslak',
          },
          ...x.cekilis.liste,
        ],
      },
    }));
    setAcikId(id);
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: space[3], backgroundColor: c.warningSoft, borderRadius: radius.lg, padding: space[4] }}>
        <Icon ios="exclamationmark.triangle.fill" md="warning" size={20} color={c.warning} />
        <Text variant="bodySm" style={{ flex: 1, color: c.warning }}>
          Türkiye’de çekilişli kampanyalar Milli Piyango İdaresi’nin izniyle düzenlenir ve izin sayısı katılım koşullarında yazmalıdır. İzin her çekiliş için ayrı alınır. İzin gelmeden çekilişi yayına almayın, genel anahtarı açmayın.
        </Text>
      </View>

      <Kutu>
        <Anahtar
          etiket="Çekilişler müşterilere açık"
          aciklama={a.cekilis.acik ? 'Açık: izni girilmiş ve yayındaki çekilişler KeePara sekmesinde görünür.' : 'Kapalı: hiçbir çekiliş müşteriye görünmez, bilet satılmaz.'}
          deger={a.cekilis.acik}
          onChange={anahtar}
        />
      </Kutu>

      <Section title="Çekilişler" action={<Button title="Yeni çekiliş" size="sm" variant="secondary" icon={{ ios: 'plus', md: 'add' }} onPress={yeni} />}>
        {a.cekilis.liste.length === 0 ? <Text color="inkMuted">Henüz çekiliş yok.</Text> : null}
        {a.cekilis.liste.map((k) => (
          <CekilisSatiri key={k.id} k={k} acik={acikId === k.id} onAc={() => setAcikId(acikId === k.id ? undefined : k.id)} />
        ))}
      </Section>
    </Screen>
  );
}

function CekilisSatiri({ k, acik, onAc }: { k: Cekilis; acik: boolean; onAc: () => void }) {
  const c = useColors();
  const { ayarlar: a, guncelle } = useAyarlar();
  const { toplam, cek, iptal, kayit } = useCekilis();
  const t = toplam(k.id);
  const d = durumEtiketi[k.durum];
  const hatalar = cekilisHatalari(k);
  const duzenlenebilir = k.durum === 'taslak';
  const yaz = (p: Partial<Cekilis>) => guncelle((x) => ({ ...x, cekilis: { ...x.cekilis, liste: x.cekilis.liste.map((y) => (y.id === k.id ? { ...y, ...p } : y)) } }));
  const sonuc = kayit.sonuclar[k.id];

  const durumDegistir = (v: 'taslak' | 'yayinda') => {
    if (v === 'yayinda' && hatalar.length) return Alert.alert('Yayına alınamaz', hatalar.join('\n'));
    if (v === 'taslak' && t.bilet > 0) return Alert.alert('Taslağa çekilemez', 'Bilet satılmış bir çekiliş taslağa dönemez; gerekirse iptal edin.');
    yaz({ durum: v });
  };

  const cekilisYap = () => {
    const erken = k.cekilisTarihi > new Date().toISOString().slice(0, 10);
    Alert.alert(
      'Kazananı çek (önizleme)',
      `${erken ? 'Çekiliş günü henüz gelmedi. ' : ''}Bu telefondaki biletler arasından ${k.kazananSayisi} kazanan seçilecek. Gerçek çekilişin nasıl yapılacağı (ör. noter huzurunda) MPİ izninde yazar.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Çek',
          onPress: () => {
            const r = cek(k);
            if ('hata' in r) return Alert.alert('Çekilemedi', r.hata);
            haptics.success();
          },
        },
      ],
    );
  };

  const iptalEt = () =>
    Alert.alert('Çekilişi iptal et', `${t.bilet} biletin ${a.coin.ad} bedeli sahiplerine iade edilecek. Geri alınamaz.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'İptal et', style: 'destructive', onPress: () => iptal(k) },
    ]);

  return (
    <Kutu>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[2] }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title3">{k.ad || 'Adsız çekiliş'}</Text>
          <Text variant="caption" color="inkMuted">
            {[k.odul || 'Ödül yazılmadı', `${t.bilet} bilet · ${t.kisi} kişi`, izinVar(k) ? `MPİ ${k.izinNo}` : 'MPİ izni yok'].join(' · ')}
          </Text>
        </View>
        <Badge label={d.label} tone={d.tone} />
      </View>

      {sonuc ? (
        <Text variant="bodySm">
          Kazananlar: {sonuc.kazananlar.map((x) => `${adGizle(x.ad)}`).join(', ')}
        </Text>
      ) : null}

      <Button title={acik ? 'Kapat' : duzenlenebilir ? 'Düzenle' : 'Ayrıntılar'} variant="text" size="sm" onPress={onAc} />

      {acik ? (
        <View style={{ gap: space[4] }}>
          {duzenlenebilir ? (
            <>
              <Metin etiket="Çekilişin adı" deger={k.ad} onKaydet={(v) => yaz({ ad: v })} placeholder="Örn. Ocak çekilişi" />
              <Metin etiket="Ödül" deger={k.odul} onKaydet={(v) => yaz({ odul: v })} placeholder="Örn. 2 kişilik akşam yemeği" />
              <IsletmeSecici deger={k.businessId} onChange={(id) => yaz({ businessId: id })} yalnizcaUyeler />
              <View style={{ flexDirection: 'row', gap: space[3] }}>
                <View style={{ flex: 1 }}>
                  <SayiAlani etiket="Bilet" birim={a.coin.ad} tamSayi min={1} deger={k.biletBedeli} onCommit={(n) => n != null && yaz({ biletBedeli: n })} />
                </View>
                <View style={{ flex: 1 }}>
                  <SayiAlani etiket="Kişi başı en fazla" birim="bilet" tamSayi min={1} max={100} deger={k.kisiBasiEnFazla} onCommit={(n) => n != null && yaz({ kisiBasiEnFazla: n })} />
                </View>
              </View>
              <SayiAlani etiket="Kazanan sayısı" tamSayi min={1} max={100} deger={k.kazananSayisi} onCommit={(n) => n != null && yaz({ kazananSayisi: n })} />
              <View style={{ flexDirection: 'row', gap: space[3] }}>
                <View style={{ flex: 1 }}>
                  <Metin etiket="Satış bitişi" deger={k.satisBitis} onKaydet={(v) => yaz({ satisBitis: v })} placeholder="2027-01-28" tarih />
                </View>
                <View style={{ flex: 1 }}>
                  <Metin etiket="Çekiliş günü" deger={k.cekilisTarihi} onKaydet={(v) => yaz({ cekilisTarihi: v })} placeholder="2027-01-31" tarih />
                </View>
              </View>
              <View style={{ gap: space[3], borderTopWidth: 1, borderColor: c.line, paddingTop: space[4] }}>
                <Text variant="label">Milli Piyango İdaresi izni</Text>
                <View style={{ flexDirection: 'row', gap: space[3] }}>
                  <View style={{ flex: 1 }}>
                    <Metin etiket="İzin sayısı" deger={k.izinNo} onKaydet={(v) => yaz({ izinNo: v })} placeholder="E-…" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Metin etiket="İzin tarihi" deger={k.izinTarihi} onKaydet={(v) => yaz({ izinTarihi: v })} placeholder="2027-01-05" tarih />
                  </View>
                </View>
                <Metin etiket="Katılım koşulları" deger={k.kosullar} onKaydet={(v) => yaz({ kosullar: v })} cokSatir />
                <Text variant="caption" color="inkMuted">
                  Koşullar MPİ’ye başvururken verdiğiniz metinle aynı olmalı. İzin sayısı ve tarihi kartın altında müşteriye gösterilir.
                </Text>
              </View>
            </>
          ) : null}

          {k.durum === 'taslak' || k.durum === 'yayinda' ? (
            <SecimGrubu
              etiket="Durum"
              secenekler={[
                { id: 'taslak', ad: 'Taslak' },
                { id: 'yayinda', ad: 'Yayında' },
              ]}
              deger={k.durum}
              onChange={durumDegistir}
            />
          ) : null}
          {k.durum === 'taslak' && hatalar.length ? (
            <View style={{ gap: 2 }}>
              {hatalar.map((h) => (
                <Text key={h} variant="caption" color="danger">
                  {h}
                </Text>
              ))}
            </View>
          ) : null}
          {k.durum === 'yayinda' && !a.cekilis.acik ? (
            <Text variant="caption" color="warning">
              Yayında, ama genel anahtar kapalı olduğu için müşteriler görmüyor.
            </Text>
          ) : null}

          <View style={{ gap: space[2] }}>
            <Text variant="label">Müşterinin göreceği</Text>
            <CekilisKarti c={k} onizleme />
          </View>

          {k.durum === 'yayinda' ? (
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Button title="Kazananı çek" size="sm" style={{ flex: 1 }} onPress={cekilisYap} />
              <Button title="İptal et" size="sm" variant="outline" style={{ flex: 1 }} onPress={iptalEt} />
            </View>
          ) : k.durum === 'taslak' ? (
            <Button
              title="Taslağı sil"
              variant="text"
              size="sm"
              onPress={() => guncelle((x) => ({ ...x, cekilis: { ...x.cekilis, liste: x.cekilis.liste.filter((y) => y.id !== k.id) } }))}
            />
          ) : null}
        </View>
      ) : null}
    </Kutu>
  );
}

/** Bırakınca kaydeden metin alanı; `tarih` ise YYYY-AA-GG denetler. */
function Metin({ etiket, deger, onKaydet, placeholder, tarih, cokSatir }: { etiket: string; deger: string; onKaydet: (v: string) => void; placeholder?: string; tarih?: boolean; cokSatir?: boolean }) {
  const [m, setM] = useState(deger);
  const [onceki, setOnceki] = useState(deger);
  const [hata, setHata] = useState<string | undefined>();
  if (deger !== onceki) {
    setOnceki(deger);
    setM(deger);
  }
  const bitir = () => {
    const v = m.trim();
    if (tarih && v && !tarihGecerli(v)) return setHata('YYYY-AA-GG biçiminde yazın.');
    setHata(undefined);
    onKaydet(v);
  };
  return <TextField label={etiket} value={m} onChangeText={setM} onBlur={bitir} placeholder={placeholder} error={hata} multiline={cokSatir} autoCorrect={!tarih} keyboardType={tarih ? 'numbers-and-punctuation' : 'default'} />;
}
