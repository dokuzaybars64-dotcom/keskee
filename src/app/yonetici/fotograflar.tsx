import { Image } from 'expo-image';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Anahtar, Kutu } from '@/components/ekosistem/form';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getBusiness, getDistrict } from '@/data';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { EN_AZ_PIKSEL, fotoDurumu, useFotograflar, type FotoDurumu, type MekanFotosu } from '@/ekosistem/fotograflar';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

const durumlar: { id: FotoDurumu; ad: string }[] = [
  { id: 'bekliyor', ad: 'Bekleyen' },
  { id: 'onayli', ad: 'Yayında' },
  { id: 'reddedildi', ad: 'Reddedilen' },
];

const hazirNedenler = ['Bulanık ya da karanlık', 'Mekana ait görünmüyor', 'Yüz ya da plaka seçiliyor', 'İnternetten alınmış', 'Yazı / afiş ağırlıklı'];

/** Yönetici: işletmelerin yüklediği fotoğrafları onaylar ya da reddeder; demo görsellerini kapatır. */
export default function FotoOnaylari() {
  const { user } = useAuth();
  const { ayarlar: a, guncelle } = useAyarlar();
  const { fotolar } = useFotograflar();
  const [durum, setDurum] = useState<FotoDurumu>('bekliyor');
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const liste = fotolar.filter((f) => f.durum === durum).sort((x, y) => y.yuklendi.localeCompare(x.yuklendi));

  return (
    <Screen>
      <Kutu>
        <Anahtar
          etiket="Demo görselleri göster"
          aciklama="Onaylı fotoğrafı olmayan mekanlarda Google Haritalar’dan alınan görseller yalnızca deneme içindir. Yayından önce kapatın; kapalıyken çizimli yer tutucu görünür."
          deger={a.fotograf.demoGorseller}
          onChange={(v) => guncelle((x) => ({ ...x, fotograf: { ...x.fotograf, demoGorseller: v } }))}
        />
      </Kutu>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {durumlar.map((d) => (
          <Chip key={d.id} label={`${d.ad} (${fotolar.filter((f) => f.durum === d.id).length})`} selected={durum === d.id} onPress={() => setDurum(d.id)} />
        ))}
      </View>

      {liste.length === 0 ? <Text color="inkMuted">Bu listede fotoğraf yok.</Text> : <View style={{ gap: space[5] }}>{liste.map((f) => <FotoKarti key={f.id} f={f} />)}</View>}
    </Screen>
  );
}

function FotoKarti({ f }: { f: MekanFotosu }) {
  const c = useColors();
  const { onayla, reddet } = useFotograflar();
  const [redAcik, setRedAcik] = useState(false);
  const [neden, setNeden] = useState('');
  const b = getBusiness(f.businessId);
  const d = fotoDurumu[f.durum];
  const uzun = Math.max(f.genislik, f.yukseklik);

  return (
    <View style={{ gap: space[2] }}>
      <Image source={{ uri: f.uri }} contentFit="cover" style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: c.surfaceSunken }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <View style={{ flex: 1 }}>
          <Text variant="title3">{b?.name ?? 'İşletme'}</Text>
          <Text variant="caption" color="inkMuted">
            {[getDistrict(b?.districtId ?? '')?.name, `${f.genislik}×${f.yukseklik}`, formatDate(f.yuklendi.slice(0, 10)), f.kapak ? 'kapak' : null].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Badge label={d.label} tone={d.tone} />
      </View>
      {uzun < EN_AZ_PIKSEL ? (
        <Text variant="caption" color="warning">
          Uzun kenar {uzun} px; kural en az {EN_AZ_PIKSEL} px.
        </Text>
      ) : null}
      {f.redNedeni ? (
        <Text variant="caption" color="danger">
          Neden: {f.redNedeni}
        </Text>
      ) : null}

      {f.durum === 'bekliyor' ? (
        redAcik ? (
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {hazirNedenler.map((n) => (
                <Chip key={n} label={n} selected={neden === n} onPress={() => setNeden(n)} />
              ))}
            </View>
            <TextField label="Red nedeni (işletme görür)" value={neden} onChangeText={setNeden} />
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Button title="Vazgeç" variant="text" size="sm" onPress={() => setRedAcik(false)} />
              <Button
                title="Reddet"
                variant="outline"
                size="sm"
                disabled={neden.trim().length < 3}
                onPress={() => {
                  reddet(f.id, neden.trim());
                  haptics.medium();
                }}
              />
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <Button
              title="Onayla"
              size="sm"
              style={{ flex: 1 }}
              onPress={() => {
                onayla(f.id);
                haptics.success();
              }}
            />
            <Button title="Reddet" size="sm" variant="outline" style={{ flex: 1 }} onPress={() => setRedAcik(true)} />
          </View>
        )
      ) : f.durum === 'onayli' ? (
        <Button title="Yayından kaldır" variant="text" size="sm" onPress={() => setRedAcik(true)} />
      ) : null}
      {f.durum === 'onayli' && redAcik ? (
        <View style={{ gap: space[2] }}>
          <TextField label="Kaldırma nedeni (işletme görür)" value={neden} onChangeText={setNeden} />
          <Button title="Kaldır" variant="outline" size="sm" disabled={neden.trim().length < 3} onPress={() => reddet(f.id, neden.trim())} />
        </View>
      ) : null}
    </View>
  );
}
