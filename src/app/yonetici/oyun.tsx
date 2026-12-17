import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Anahtar, Kutu, SayiAlani } from '@/components/ekosistem/form';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { gorevBaslik, gorevTuruAdi, ROZETLER, seviyeHatalari, varsayilanGorevler, varsayilanSeviyeler, type Gorev, type Seviye } from '@/ekosistem/oyun';
import { useAuth } from '@/lib/auth';
import { space, useColors } from '@/theme';

/**
 * Yönetici: seviyeler (eşik ve seviye ödülü) ve haftalık görevler (hedef, ödül, açık/kapalı).
 * Rozetler sabittir; burada yalnızca listelenir. Alan bırakılınca kaydedilir.
 */
export default function OyunAyarlari() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a, guncelle } = useAyarlar();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const o = a.oyun;
  const coin = a.coin.ad;

  const seviyeYaz = (i: number, p: Partial<Seviye>) => guncelle((x) => ({ ...x, oyun: { ...x.oyun, seviyeler: x.oyun.seviyeler.map((s, k) => (k === i ? { ...s, ...p } : s)) } }));
  const gorevYaz = (id: string, p: Partial<Gorev>) => guncelle((x) => ({ ...x, oyun: { ...x.oyun, gorevler: x.oyun.gorevler.map((g) => (g.id === id ? { ...g, ...p } : g)) } }));
  const hatalar = seviyeHatalari(o.seviyeler);

  return (
    <Screen>
      <Kutu>
        <Anahtar
          etiket="Seviye ve görevler açık"
          aciklama={`Kapatınca ${coin} sekmesinde seviye, görev ve rozet görünmez; seviye ödülü verilmez. Kazanılan coin etkilenmez.`}
          deger={o.acik}
          onChange={(v) => guncelle((x) => ({ ...x, oyun: { ...x.oyun, acik: v } }))}
        />
      </Kutu>

      <Section title="Seviyeler" note="toplam kazanca göre">
        <Text variant="bodySm" color="inkMuted">
          Kullanıcının bugüne kadar kazandığı toplam {coin} (harcadıkları düşülmez) eşiği geçince seviye atlar ve o seviyenin çark hakkı bir kez hesabına eklenir.
        </Text>
        {o.seviyeler.map((s, i) => (
          <Kutu key={i}>
            <SeviyeAdi ad={s.ad} sira={i + 1} onKaydet={(ad) => seviyeYaz(i, { ad })} />
            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <View style={{ flex: 1 }}>
                {i === 0 ? (
                  <Text variant="caption" color="inkMuted">
                    İlk seviye: herkes buradan başlar.
                  </Text>
                ) : (
                  <SayiAlani etiket="Eşik" birim={coin} tamSayi min={1} deger={s.esik} onCommit={(n) => n != null && seviyeYaz(i, { esik: n })} />
                )}
              </View>
              {i > 0 ? (
                <View style={{ flex: 1 }}>
                  <SayiAlani etiket="Çark ek hakkı" birim="hak" tamSayi max={20} deger={s.carkHak} onCommit={(n) => n != null && seviyeYaz(i, { carkHak: n })} />
                </View>
              ) : null}
            </View>
          </Kutu>
        ))}
        {hatalar.length ? (
          <View style={{ gap: 2 }}>
            {hatalar.map((h) => (
              <Text key={h} variant="bodySm" color="danger">
                {h}
              </Text>
            ))}
          </View>
        ) : null}
        <Button title="Seviyeleri varsayılana döndür" variant="text" size="sm" onPress={() => guncelle((x) => ({ ...x, oyun: { ...x.oyun, seviyeler: varsayilanSeviyeler } }))} />
      </Section>

      <Section title="Haftalık görevler" note="pazartesi yenilenir">
        {o.gorevler.map((g) => (
          <Kutu key={g.id}>
            <Anahtar etiket={gorevTuruAdi[g.tur]} aciklama={`Kullanıcı görür: “${gorevBaslik(g)}”`} deger={g.aktif} onChange={(v) => gorevYaz(g.id, { aktif: v })} />
            {g.aktif ? (
              <View style={{ flexDirection: 'row', gap: space[3] }}>
                <View style={{ flex: 1 }}>
                  <SayiAlani etiket="Hedef" birim="kez" tamSayi min={1} max={50} deger={g.hedef} onCommit={(n) => n != null && gorevYaz(g.id, { hedef: n })} />
                </View>
                <View style={{ flex: 1 }}>
                  <SayiAlani etiket="Ödül" birim={coin} tamSayi deger={g.odul} onCommit={(n) => n != null && gorevYaz(g.id, { odul: n })} />
                </View>
              </View>
            ) : null}
          </Kutu>
        ))}
        <Text variant="caption" color="inkMuted">
          Görev ödülüne Plus çarpanı uygulanmaz. Bir görevi kapatmak bu haftaki ilerlemeyi silmez; açınca kaldığı yerden sayılır.
        </Text>
        <Button title="Görevleri varsayılana döndür" variant="text" size="sm" onPress={() => guncelle((x) => ({ ...x, oyun: { ...x.oyun, gorevler: varsayilanGorevler } }))} />
      </Section>

      <Section title="Rozetler" note="sabit">
        <View style={{ borderTopWidth: 1, borderColor: c.line }}>
          {ROZETLER.map((r) => (
            <View key={r.id} style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1, borderColor: c.line }}>
              <Text variant="label" style={{ width: 96 }}>
                {r.ad}
              </Text>
              <Text variant="bodySm" color="inkMuted" style={{ flex: 1 }}>
                {r.aciklama}
              </Text>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

function SeviyeAdi({ ad, sira, onKaydet }: { ad: string; sira: number; onKaydet: (ad: string) => void }) {
  const [metin, setMetin] = useState(ad);
  const [onceki, setOnceki] = useState(ad);
  if (ad !== onceki) {
    setOnceki(ad);
    setMetin(ad);
  }
  return (
    <TextField
      label={`${sira}. seviyenin adı`}
      value={metin}
      onChangeText={setMetin}
      onBlur={() => metin.trim() && onKaydet(metin.trim())}
      error={metin.trim() ? undefined : 'Ad boş olamaz.'}
      maxLength={16}
    />
  );
}
