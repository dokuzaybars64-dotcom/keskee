import { Image } from 'expo-image';
import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Modal, Pressable, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getBusiness, getDistrict } from '@/data';
import { bolgeKazanimi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeOf, useCuzdan } from '@/ekosistem/cuzdan';
import { kanitDurumu, kanitTuruAdi, useKanitlar, type Kanit, type KanitDurumu, type KanitTuru } from '@/ekosistem/kanitlar';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

const durumlar: { id: KanitDurumu; ad: string }[] = [
  { id: 'bekliyor', ad: 'Bekleyen' },
  { id: 'onayli', ad: 'Onaylanan' },
  { id: 'reddedildi', ad: 'Reddedilen' },
];

const hazirNedenler = ['Görüntü okunmuyor', 'Yorum / hikaye bulunamadı', 'Etiket görünmüyor', 'Başka işletme', 'Aynı görüntü tekrar gönderilmiş'];

/**
 * Yönetici: Google Haritalar yorumu ve Instagram hikayesi ekran görüntüleri. Onaylanınca coin
 * kullanıcının hesabına (işletmenin / kullanıcının bölgesindeki miktarla) eklenir.
 */
export default function KeeParaOnaylari() {
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { kanitlar } = useKanitlar();
  const [durum, setDurum] = useState<KanitDurumu>('bekliyor');
  const [tur, setTur] = useState<KanitTuru | 'tumu'>('tumu');
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const liste = kanitlar.filter((k) => k.durum === durum && (tur === 'tumu' || k.tur === tur));

  return (
    <Screen>
      <Stack.Screen options={{ title: `${a.coin.ad} gönderileri` }} />
      <Text color="inkMuted">
        Google ve Instagram paylaşımları otomatik doğrulanamaz. Ekran görüntüsünde kullanıcının adı, işletme (ya da {a.keepara.instagramHesabi} etiketi) ve yorum / hikaye görünüyorsa onaylayın.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {durumlar.map((d) => (
          <Chip key={d.id} label={`${d.ad} (${kanitlar.filter((k) => k.durum === d.id).length})`} selected={durum === d.id} onPress={() => setDurum(d.id)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Chip label="Tümü" selected={tur === 'tumu'} onPress={() => setTur('tumu')} />
        <Chip label="Google Haritalar" selected={tur === 'harita'} onPress={() => setTur('harita')} />
        <Chip label="Instagram" selected={tur === 'instagram'} onPress={() => setTur('instagram')} />
      </View>
      {liste.length === 0 ? <Text color="inkMuted">Bu listede gönderi yok.</Text> : <View style={{ gap: space[3] }}>{liste.map((k) => <KanitKarti key={k.id} k={k} />)}</View>}
    </Screen>
  );
}

function KanitKarti({ k }: { k: Kanit }) {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { kanitlar, onayla, reddet } = useKanitlar();
  const { plusAktif } = useCuzdan();
  const [buyuk, setBuyuk] = useState(false);
  const [foto, setFoto] = useState(!!k.foto);
  const [redAcik, setRedAcik] = useState(false);
  const [neden, setNeden] = useState('');
  const isletme = k.businessId ? getBusiness(k.businessId) : undefined;
  const bolge = k.bolge ?? bolgeOf(isletme?.districtId);
  const m = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const taban = k.tur === 'harita' ? m.yorum + (foto ? m.haritaFoto : 0) : m.instagramHikaye;
  const plus = plusAktif(k.userId);
  const verilecek = Math.round(taban * (plus ? m.plusCarpan : 1));
  const oncekiler = kanitlar.filter((x) => x.userId === k.userId && x.id !== k.id);
  const d = kanitDurumu[k.durum];

  const onaylaBas = () => {
    const r = onayla(k.id, { foto });
    if ('hata' in r) return Alert.alert('Onaylanamadı', r.hata);
    haptics.success();
  };

  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[3], backgroundColor: c.surfaceRaised }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <Text variant="title3" style={{ flex: 1 }}>
          {kanitTuruAdi[k.tur]}
        </Text>
        <Badge label={d.label} tone={d.tone} />
      </View>
      <Text variant="caption" color="inkMuted">
        {[k.userName, isletme ? `${isletme.name} (${getDistrict(isletme.districtId)?.name ?? ''})` : null, formatDate(k.olusturuldu.slice(0, 10))].filter(Boolean).join(' · ')}
      </Text>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel="Ekran görüntüsünü büyüt" onPress={() => setBuyuk(true)}>
        <Image source={{ uri: k.gorsel }} contentFit="cover" style={{ width: '100%', height: 220, borderRadius: radius.md, backgroundColor: c.surfaceSunken }} />
        <Text variant="caption" color="brandText" style={{ marginTop: space[1] }}>
          Büyütmek için dokunun
        </Text>
      </Pressable>
      {k.link ? (
        k.link.startsWith('http') ? (
          <Button title="Bağlantıyı aç" variant="text" size="sm" onPress={() => Linking.openURL(k.link!).catch(() => {})} />
        ) : (
          <Text variant="bodySm">Hesap: {k.link}</Text>
        )
      ) : null}
      <Text variant="caption" color="inkMuted">
        Bu kullanıcının diğer gönderileri: {oncekiler.length} ({oncekiler.filter((x) => x.durum === 'reddedildi').length} reddedilmiş){plus ? ' · Plus üyesi' : ''}
      </Text>

      {k.durum === 'bekliyor' ? (
        <>
          {k.tur === 'harita' && m.haritaFoto > 0 ? (
            <Checkbox checked={foto} onChange={setFoto} label={`Yorumda fotoğraf da var (+${m.haritaFoto})${k.foto ? '' : ' · kullanıcı işaretlemedi'}`} />
          ) : null}
          {redAcik ? (
            <View style={{ gap: space[2] }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {hazirNedenler.map((n) => (
                  <Chip key={n} label={n} selected={neden === n} onPress={() => setNeden(n)} />
                ))}
              </View>
              <TextField label="Red nedeni (kullanıcı görür)" value={neden} onChangeText={setNeden} />
              <View style={{ flexDirection: 'row', gap: space[2] }}>
                <Button title="Vazgeç" variant="text" size="sm" onPress={() => setRedAcik(false)} />
                <Button
                  title="Reddet"
                  variant="outline"
                  size="sm"
                  disabled={neden.trim().length < 3}
                  onPress={() => {
                    reddet(k.id, neden.trim());
                    haptics.medium();
                  }}
                />
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Button title={`Onayla (+${verilecek})`} size="sm" style={{ flex: 1 }} onPress={onaylaBas} />
              <Button title="Reddet" variant="outline" size="sm" style={{ flex: 1 }} onPress={() => setRedAcik(true)} />
            </View>
          )}
        </>
      ) : k.durum === 'onayli' ? (
        <Text variant="bodySm" color="success">
          +{k.miktar} {a.coin.ad} verildi{k.foto ? ' (fotoğraflı)' : ''}.
        </Text>
      ) : (
        <Text variant="bodySm" color="danger">
          Neden: {k.redNedeni}
        </Text>
      )}

      <Modal visible={buyuk} transparent animationType="fade" onRequestClose={() => setBuyuk(false)}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={() => setBuyuk(false)} style={{ flex: 1, backgroundColor: c.scrim, padding: space[4], justifyContent: 'center' }}>
          <Image source={{ uri: k.gorsel }} contentFit="contain" style={{ width: '100%', height: '90%' }} />
        </Pressable>
      </Modal>
    </View>
  );
}
