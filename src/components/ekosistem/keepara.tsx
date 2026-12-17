import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import type { AndroidSymbol } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Icon, type SFSymbol } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getBusiness, getDistrict, listBusinesses } from '@/data';
import { kanitDurumu, kanitTuruAdi, type Kanit } from '@/ekosistem/kanitlar';
import { radius, space, useColors } from '@/theme';

/** Kazanma yolu satırı: simge, başlık, açıklama, sağda miktar rozeti; altında isteğe bağlı eylem. */
export function KazanSatiri({
  ios,
  md,
  baslik,
  aciklama,
  miktar,
  children,
  onPress,
}: {
  ios: SFSymbol;
  md: AndroidSymbol;
  baslik: string;
  aciklama: string;
  miktar: string;
  children?: ReactNode;
  onPress?: () => void;
}) {
  const c = useColors();
  const ic = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.brandWash, alignItems: 'center', justifyContent: 'center' }}>
          <Icon ios={ios} md={md} size={20} color={c.brandText} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="label">{baslik}</Text>
          <Text variant="caption" color="inkMuted">
            {aciklama}
          </Text>
        </View>
        <Badge label={miktar} tone="gold" />
        {onPress ? <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} /> : null}
      </View>
      {children}
    </>
  );
  const stil = { borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[3], backgroundColor: c.surfaceRaised } as const;
  return onPress ? (
    <PressableScale haptic="light" accessibilityRole="button" accessibilityLabel={`${baslik}, ${miktar}`} onPress={onPress} style={stil}>
      {ic}
    </PressableScale>
  ) : (
    <View style={stil}>{ic}</View>
  );
}

/** Numaralı adım başlığı (gönderim formlarında). */
export function Adim({ no, baslik, children }: { no: number; baslik: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="label" color="onBrand">
            {no}
          </Text>
        </View>
        <Text variant="title3" style={{ flex: 1 }}>
          {baslik}
        </Text>
      </View>
      {children}
    </View>
  );
}

/** İşletme seçici: ada göre arama, en fazla 8 sonuç. */
export function IsletmeSecici({ deger, onChange, yalnizcaUyeler }: { deger?: string; onChange: (id: string) => void; yalnizcaUyeler?: boolean }) {
  const c = useColors();
  const [q, setQ] = useState('');
  const secili = deger ? getBusiness(deger) : undefined;
  const tumu = listBusinesses({ query: q }).filter((b) => !yalnizcaUyeler || b.ownerId);
  const sonuc = tumu.slice(0, 8);
  return (
    <View style={{ gap: space[2] }}>
      {secili ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], backgroundColor: c.brandWash, borderRadius: radius.lg, padding: space[3] }}>
          <Icon ios="checkmark.circle.fill" md="check_circle" size={18} color={c.brand} />
          <View style={{ flex: 1 }}>
            <Text variant="label">{secili.name}</Text>
            <Text variant="caption" color="inkMuted">
              {[getDistrict(secili.districtId)?.name, secili.address].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>
      ) : null}
      <TextField label={secili ? 'Başka işletme ara' : 'İşletme ara'} value={q} onChangeText={setQ} placeholder="Örn. Kalepark" autoCorrect={false} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {sonuc.map((b) => (
          <Chip key={b.id} label={b.name} selected={b.id === deger} onPress={() => onChange(b.id)} />
        ))}
      </View>
      {tumu.length > sonuc.length ? (
        <Text variant="caption" color="inkMuted">
          {tumu.length - sonuc.length} işletme daha var; aramayı daraltın.
        </Text>
      ) : sonuc.length === 0 ? (
        <Text variant="caption" color="inkMuted">
          Bu adla işletme bulunamadı.
        </Text>
      ) : null}
    </View>
  );
}

/** Ekran görüntüsü seçme alanı (galeriden). */
export function GorselAlani({ uri, onChange, aciklama }: { uri?: string; onChange: (uri: string) => void; aciklama: string }) {
  const c = useColors();
  const sec = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (r.canceled || !r.assets[0]) return;
    onChange(r.assets[0].uri);
  };
  return (
    <View style={{ gap: space[2] }}>
      {uri ? (
        <Image source={{ uri }} contentFit="contain" style={{ width: '100%', height: 320, borderRadius: radius.lg, backgroundColor: c.surfaceSunken }} />
      ) : (
        <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: c.lineStrong, borderRadius: radius.lg, padding: space[6], alignItems: 'center', gap: space[2] }}>
          <Icon ios="photo.on.rectangle" md="add_photo_alternate" size={28} color={c.inkMuted} />
          <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
            {aciklama}
          </Text>
        </View>
      )}
      <Button title={uri ? 'Görseli değiştir' : 'Galeriden ekran görüntüsü seç'} variant={uri ? 'text' : 'secondary'} icon={{ ios: 'photo', md: 'image' }} onPress={() => sec().catch(() => Alert.alert('Galeri açılamadı', 'Fotoğraflara erişim iznini Ayarlar’dan açın.'))} />
    </View>
  );
}

/** Kullanıcının gönderisinin özeti (durum ve sonuç). */
export function KanitOzeti({ k, coinAdi }: { k: Kanit; coinAdi: string }) {
  const c = useColors();
  const d = kanitDurumu[k.durum];
  const isletme = k.businessId ? getBusiness(k.businessId) : undefined;
  return (
    <View style={{ flexDirection: 'row', gap: space[3], padding: space[3], alignItems: 'center' }}>
      <Image source={{ uri: k.gorsel }} contentFit="cover" style={{ width: 44, height: 44, borderRadius: radius.sm, backgroundColor: c.surfaceSunken }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodySm">{[kanitTuruAdi[k.tur], isletme?.name].filter(Boolean).join(': ')}</Text>
        <Text variant="caption" color={k.durum === 'reddedildi' ? 'danger' : 'inkMuted'}>
          {k.durum === 'reddedildi' && k.redNedeni
            ? `Neden: ${k.redNedeni}`
            : k.durum === 'onayli'
              ? `+${k.miktar ?? 0} ${coinAdi} eklendi`
              : `${formatDate(k.olusturuldu.slice(0, 10))} · yönetici kontrol edecek`}
        </Text>
      </View>
      <Badge label={d.label} tone={d.tone} />
    </View>
  );
}
