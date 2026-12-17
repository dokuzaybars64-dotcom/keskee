import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Redirect } from 'expo-router';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { GoldBadge } from '@/components/cards';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { EN_AZ_PIKSEL, EN_FAZLA_FOTO, fotoDurumu, useFotograflar, type MekanFotosu } from '@/ekosistem/fotograflar';
import { useAuth } from '@/lib/auth';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/** İşletme: kendi fotoğraflarını yükler, kapak ve sıra seçer; yönetici onaylayınca yayına girer. */
export default function IsletmeFotograflari() {
  const c = useColors();
  const { user } = useAuth();
  const { business } = useIsletmeHesabi();
  const { isletmeninki, ekle } = useFotograflar();
  if (!user || user.role !== 'isyeri') return <Redirect href="/giris" />;

  if (!business) {
    return (
      <Screen>
        <Text variant="title2">Önce hesabınız onaylansın</Text>
        <Text color="inkMuted">Mekan sayfanız açılınca fotoğraflarınızı buradan yükleyebilirsiniz.</Text>
      </Screen>
    );
  }

  const liste = isletmeninki(business.id);
  const sayilan = liste.filter((x) => x.durum !== 'reddedildi').length;
  const kalan = EN_FAZLA_FOTO - sayilan;

  const yukle = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85, allowsMultipleSelection: true, selectionLimit: kalan });
    if (r.canceled || r.assets.length === 0) return;
    const hatalar: string[] = [];
    let eklenen = 0;
    for (const a of r.assets) {
      const s = ekle(business.id, { uri: a.uri, width: a.width, height: a.height });
      if ('hata' in s) hatalar.push(s.hata);
      else eklenen++;
    }
    if (eklenen) haptics.success();
    if (hatalar.length) Alert.alert(eklenen ? `${eklenen} fotoğraf eklendi` : 'Eklenemedi', [...new Set(hatalar)].join('\n'));
  };

  const izinIste = () =>
    Alert.alert('Fotoğraf hakları', 'Yüklediğiniz fotoğrafların işletmenize ait olduğunu ya da kullanma hakkınız bulunduğunu ve keskee’de yayınlanmasına izin verdiğinizi onaylıyor musunuz?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Onaylıyorum', onPress: () => yukle().catch(() => Alert.alert('Galeri açılamadı', 'Fotoğraflara erişim iznini Ayarlar’dan açın.')) },
    ]);

  return (
    <Screen>
      <Text color="inkMuted">
        Fotoğrafları siz yükleyin, keskee onaylasın. Onaylananlar mekan sayfanızda ve kampanya kartlarında görünür; ilk sıradaki kapak olur.
      </Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[3] }}>
        {liste.map((f) => (
          <Kare key={f.id} f={f} />
        ))}
        {kalan > 0 ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Fotoğraf ekle"
            haptic="light"
            onPress={izinIste}
            style={{ flexBasis: '47%', flexGrow: 1, maxWidth: '49%', aspectRatio: 1, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.brand, alignItems: 'center', justifyContent: 'center', gap: space[1] }}>
            <Icon ios="plus" md="add" size={24} color={c.brandText} />
            <Text variant="label" color="brandText">
              Fotoğraf ekle
            </Text>
            <Text variant="caption" color="inkMuted">
              {kalan} yer kaldı
            </Text>
          </PressableScale>
        ) : null}
      </View>

      <Section title="Kurallar">
        <View style={{ borderTopWidth: 1, borderColor: c.line }}>
          {[
            `Uzun kenarı en az ${EN_AZ_PIKSEL} piksel olmalı; telefonla çekilen fotoğraflar genelde yeter.`,
            'Mekanınıza ve ürünlerinize ait olmalı, kendi çektiğiniz ya da kullanma hakkınız olan fotoğraflar.',
            'Müşterilerin yüzü ve araç plakaları seçilmemeli.',
            'Fiyat listesi, afiş ve logodan çok mekan ve ürün görünmeli.',
            'İnternetten (Google, Instagram) alınan fotoğraflar onaylanmaz.',
          ].map((m) => (
            <View key={m} style={{ flexDirection: 'row', gap: space[2], paddingVertical: space[3], borderBottomWidth: 1, borderColor: c.line }}>
              <Text variant="bodySm" color="brandText">
                —
              </Text>
              <Text variant="bodySm" style={{ flex: 1 }}>
                {m}
              </Text>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

function Kare({ f }: { f: MekanFotosu }) {
  const c = useColors();
  const { kapakYap, tasi, sil } = useFotograflar();
  const d = fotoDurumu[f.durum];
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, maxWidth: '49%', gap: space[2] }}>
      <View style={{ borderRadius: radius.md, overflow: 'hidden', backgroundColor: c.surfaceSunken }}>
        <Image source={{ uri: f.uri }} contentFit="cover" style={{ width: '100%', aspectRatio: 1, opacity: f.durum === 'reddedildi' ? 0.45 : 1 }} />
        {f.kapak ? (
          <View style={{ position: 'absolute', top: space[2], left: space[2] }}>
            <GoldBadge label="Kapak" />
          </View>
        ) : null}
      </View>
      <Badge label={d.label} tone={d.tone} />
      {f.redNedeni ? (
        <Text variant="caption" color="danger">
          {f.redNedeni}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], flexWrap: 'wrap' }}>
        {!f.kapak && f.durum !== 'reddedildi' ? <Eylem metin="Kapak yap" onPress={() => kapakYap(f.id)} /> : null}
        {!f.kapak && f.durum !== 'reddedildi' ? (
          <>
            <Eylem metin="‹" etiket="Öne al" onPress={() => tasi(f.id, -1)} />
            <Eylem metin="›" etiket="Geriye al" onPress={() => tasi(f.id, 1)} />
          </>
        ) : null}
        <Eylem
          metin="Sil"
          tehlike
          onPress={() =>
            Alert.alert('Fotoğrafı sil', f.durum === 'onayli' ? 'Mekan sayfanızdan da kalkacak.' : 'Bu fotoğraf silinecek.', [
              { text: 'Vazgeç', style: 'cancel' },
              { text: 'Sil', style: 'destructive', onPress: () => sil(f.id) },
            ])
          }
        />
      </View>
    </View>
  );
}

function Eylem({ metin, etiket, onPress, tehlike }: { metin: string; etiket?: string; onPress: () => void; tehlike?: boolean }) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={etiket ?? metin} hitSlop={8} haptic="light" onPress={onPress}>
      <Text variant="label" color={tehlike ? 'danger' : 'brandText'}>
        {metin}
      </Text>
    </PressableScale>
  );
}
