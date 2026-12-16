import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { BelgeOnizleme } from '@/components/belge-alani';
import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getCategory, getDistrict } from '@/data';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { durumEtiketi, useBasvurular } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';

/** Yönetici: başvuru detayı, vergi levhası, onay ya da red. */
export default function BasvuruDetay() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { basvurular, onayla, reddet } = useBasvurular();
  const [redAcik, setRedAcik] = useState(false);
  const [neden, setNeden] = useState('');
  const [hata, setHata] = useState<string | undefined>();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const b = basvurular.find((x) => x.id === id);
  if (!b) return <Screen><Text>Başvuru bulunamadı.</Text></Screen>;
  const d = durumEtiketi[b.status];

  const satirlar: [string, string | undefined][] = [
    ['Kategori', getCategory(b.categoryId)?.name],
    ['İlçe', getDistrict(b.districtId)?.name],
    ['Vergi no', b.taxNo],
    ['Telefon', b.phone],
    ['E-posta', b.email],
    ['Başvuru tarihi', formatDate(b.createdAt)],
  ];

  return (
    <Screen>
      <View style={{ gap: space[2] }}>
        <Text variant="title1">{b.businessName}</Text>
        <Badge label={d.label} tone={d.tone} />
        {b.status === 'reddedildi' && b.rejectReason ? <Text variant="bodySm" color="danger">Red nedeni: {b.rejectReason}</Text> : null}
      </View>

      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.xl, padding: space[4], gap: space[3] }}>
        {satirlar.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space[3] }}>
            <Text variant="bodySm" color="inkMuted">{k}</Text>
            <Text variant="bodySm" style={{ flexShrink: 1, textAlign: 'right' }}>{v ?? '-'}</Text>
          </View>
        ))}
      </View>

      <Section title="Vergi levhası">
        <BelgeOnizleme belge={b.document} />
      </Section>

      {b.status !== 'onayli' ? (
        <Button
          title="Onayla"
          size="lg"
          icon={{ ios: 'checkmark.seal.fill', md: 'verified' }}
          onPress={() => {
            onayla(b.id);
            haptics.success();
            Alert.alert('Onaylandı', `${b.businessName} artık kampanya yayınlayabilir.`);
            router.back();
          }}
        />
      ) : null}

      {b.status !== 'reddedildi' ? (
        redAcik ? (
          <View style={{ gap: space[3], backgroundColor: c.dangerSoft, borderRadius: radius.lg, padding: space[4] }}>
            <TextField label="Red nedeni" value={neden} onChangeText={setNeden} error={hata} placeholder="Örn. Levha okunmuyor, vergi no eşleşmiyor" multiline />
            <Button
              title="Reddet"
              variant="outline"
              onPress={() => {
                if (neden.trim().length < 5) return setHata('İş yerinin göreceği nedeni yazın.');
                reddet(b.id, neden.trim());
                haptics.medium();
                router.back();
              }}
            />
            <Button title="Vazgeç" variant="text" size="sm" onPress={() => setRedAcik(false)} />
          </View>
        ) : (
          <Button title="Reddet" variant="outline" onPress={() => setRedAcik(true)} />
        )
      ) : null}
    </Screen>
  );
}