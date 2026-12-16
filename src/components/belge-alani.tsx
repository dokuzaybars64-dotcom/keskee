import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Alert, View } from 'react-native';
import { WebView } from 'react-native-webview';

import type { BelgeDosyasi } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';
import { Button } from './button';
import { Icon } from './icon';
import { Text } from './text';

const fotografCek = async (): Promise<BelgeDosyasi | null> => {
  const izin = await ImagePicker.requestCameraPermissionsAsync();
  if (!izin.granted) {
    Alert.alert('Kamera izni gerekli', 'Vergi levhasının fotoğrafını çekmek için Ayarlar’dan kamera iznini açın.');
    return null;
  }
  const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
  if (r.canceled || !r.assets[0]) return null;
  return { uri: r.assets[0].uri, name: r.assets[0].fileName ?? 'vergi-levhasi.jpg', kind: 'image' };
};

const galeridenSec = async (): Promise<BelgeDosyasi | null> => {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
  if (r.canceled || !r.assets[0]) return null;
  return { uri: r.assets[0].uri, name: r.assets[0].fileName ?? 'vergi-levhasi.jpg', kind: 'image' };
};

const dosyaSec = async (): Promise<BelgeDosyasi | null> => {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets[0]) return null;
  const a = r.assets[0];
  const pdf = a.mimeType?.includes('pdf') || a.name.toLowerCase().endsWith('.pdf');
  return { uri: a.uri, name: a.name, kind: pdf ? 'pdf' : 'image' };
};

/** Vergi levhası yükleme alanı: fotoğraf çek, galeriden seç ya da PDF seç. */
export function BelgeAlani({
  value,
  onChange,
  error,
}: {
  value?: BelgeDosyasi;
  onChange: (b: BelgeDosyasi) => void;
  error?: string;
}) {
  const c = useColors();
  const al = (f: () => Promise<BelgeDosyasi | null>) => async () => {
    const b = await f();
    if (b) onChange(b);
  };
  const degistir = () =>
    Alert.alert('Vergi levhasını değiştir', undefined, [
      { text: 'Fotoğraf çek', onPress: al(fotografCek) },
      { text: 'Galeriden seç', onPress: al(galeridenSec) },
      { text: 'PDF seç', onPress: al(dosyaSec) },
      { text: 'Vazgeç', style: 'cancel' },
    ]);

  return (
    <View style={{ gap: space[2] }}>
      <Text variant="label">Vergi levhası</Text>
      <Text variant="caption" color="inkMuted">
        Levhanın fotoğrafını çekin ya da GİB / e-Devlet’ten indirdiğiniz PDF’i yükleyin. Yönetici onayından sonra hesabınız açılır.
      </Text>
      {value ? (
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, overflow: 'hidden' }}>
          {value.kind === 'image' ? (
            <Image source={{ uri: value.uri }} style={{ width: '100%', aspectRatio: 4 / 3 }} contentFit="cover" />
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3] }}>
            <Icon ios={value.kind === 'pdf' ? 'doc.text.fill' : 'photo'} md={value.kind === 'pdf' ? 'picture_as_pdf' : 'image'} color={c.brand} />
            <Text variant="bodySm" numberOfLines={1} style={{ flex: 1 }}>
              {value.name}
            </Text>
            <Button title="Değiştir" variant="text" size="sm" onPress={degistir} />
          </View>
        </View>
      ) : (
        <View
          style={{
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: error ? c.danger : c.lineStrong,
            borderRadius: radius.lg,
            padding: space[4],
            gap: space[2],
            backgroundColor: c.surfaceSunken,
          }}>
          <Button title="Fotoğraf çek" variant="outline" size="sm" icon={{ ios: 'camera', md: 'photo_camera' }} onPress={al(fotografCek)} />
          <Button title="Galeriden seç" variant="outline" size="sm" icon={{ ios: 'photo', md: 'image' }} onPress={al(galeridenSec)} />
          <Button title="PDF seç" variant="outline" size="sm" icon={{ ios: 'doc.text', md: 'picture_as_pdf' }} onPress={al(dosyaSec)} />
        </View>
      )}
      {error ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Yüklenen levhayı büyük gösterir: fotoğraf ya da PDF (sayfa içinde). */
export function BelgeOnizleme({ belge }: { belge?: BelgeDosyasi }) {
  const c = useColors();
  if (!belge) {
    return (
      <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[5], alignItems: 'center', gap: space[2] }}>
        <Icon ios="doc.text" md="description" color={c.inkMuted} size={28} />
        <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
          Örnek başvuru: levha dosyası eklenmemiş.
        </Text>
      </View>
    );
  }
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surfaceSunken }}>
      {belge.kind === 'image' ? (
        <Image source={{ uri: belge.uri }} style={{ width: '100%', aspectRatio: 3 / 4 }} contentFit="contain" />
      ) : (
        <WebView
          source={{ uri: belge.uri }}
          originWhitelist={['*']}
          allowFileAccess
          allowingReadAccessToURL={belge.uri}
          style={{ height: 460 }}
        />
      )}
      <Text variant="caption" color="inkMuted" numberOfLines={1} style={{ padding: space[2] }}>
        {belge.name}
      </Text>
    </View>
  );
}
