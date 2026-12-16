import { Redirect, router, Stack, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { EkosistemMenusu } from '@/components/yonetici/ekosistem-menusu';
import { KampanyaOnaylari } from '@/components/yonetici/kampanya-onaylari';
import { formatDate, getCategory, getDistrict } from '@/data';
import { useAuth } from '@/lib/auth';
import { durumEtiketi, useBasvurular, type BasvuruDurumu } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';

const filtreler: { id: BasvuruDurumu; label: string }[] = [
  { id: 'beklemede', label: 'Bekleyen' },
  { id: 'onayli', label: 'Onaylanan' },
  { id: 'reddedildi', label: 'Reddedilen' },
];

/** Yönetici: üye iş yeri başvuruları. */
export default function Basvurular() {
  const c = useColors();
  const { user, signOut } = useAuth();
  const { basvurular } = useBasvurular();
  const [filtre, setFiltre] = useState<BasvuruDurumu>('beklemede');
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  const liste = basvurular.filter((b) => b.status === filtre);

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              title="Çıkış"
              variant="text"
              size="sm"
              onPress={() => {
                signOut();
                router.replace('/giris');
              }}
            />
          ),
        }}
      />
      <EkosistemMenusu />
      <KampanyaOnaylari />
      <Text variant="title3">Üye iş yeri başvuruları</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {filtreler.map((f) => (
          <Chip
            key={f.id}
            label={`${f.label} (${basvurular.filter((b) => b.status === f.id).length})`}
            selected={filtre === f.id}
            onPress={() => setFiltre(f.id)}
          />
        ))}
      </View>
      {liste.length === 0 ? (
        <Text color="inkMuted">Bu listede başvuru yok.</Text>
      ) : (
        <View style={{ gap: space[3] }}>
          {liste.map((b) => {
            const d = durumEtiketi[b.status];
            return (
              <PressableScale
                key={b.id}
                accessibilityRole="button"
                accessibilityLabel={`${b.businessName} başvurusu, ${d.label}`}
                onPress={() => router.push(`/yonetici/${b.id}` as Href)}
                style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[1], backgroundColor: c.surfaceRaised }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] }}>
                  <Text variant="title3" style={{ flex: 1 }}>{b.businessName}</Text>
                  <Badge label={d.label} tone={d.tone} />
                </View>
                <Text variant="caption" color="inkMuted">
                  {[getCategory(b.categoryId)?.name, getDistrict(b.districtId)?.name, formatDate(b.createdAt)].filter(Boolean).join(' · ')}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1] }}>
                  <Icon ios={b.document ? 'doc.text.fill' : 'doc.text'} md="description" size={14} color={b.document ? c.success : c.inkMuted} />
                  <Text variant="caption" color={b.document ? 'success' : 'inkMuted'}>
                    {b.document ? 'Vergi levhası yüklendi' : 'Örnek başvuru (levha yok)'}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </View>
      )}
    </Screen>
  );
}