import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { getBusiness } from '@/data';
import { useAuth } from '@/lib/auth';
import { kalanGun, kuponDurumu, useCark, type Kupon } from '@/lib/cark';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/** Çarktan kazanılan ödüller: kullanılabilenler üstte, kullanılan / süresi dolanlar altta. */
export default function Oduller() {
  const { user } = useAuth();
  const { hesap } = useCark();
  const kuponlar = hesap(user?.id).kuponlar;
  const aktif = kuponlar.filter((k) => kuponDurumu(k) === 'aktif');
  const gecmis = kuponlar.filter((k) => kuponDurumu(k) !== 'aktif');

  if (kuponlar.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon={{ ios: 'gift', md: 'redeem' }}
          title="Henüz ödülün yok"
          description="Haftalık ücretsiz çarkı çevir, anlaşmalı mekanlardan ödül kazan."
          action={{ title: 'Çarka git', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Section title="Kullanılabilir">
        {aktif.length === 0 ? <Text color="inkMuted">Şu an kullanılabilir ödülün yok.</Text> : aktif.map((k) => <KuponKarti key={k.id} k={k} />)}
      </Section>
      {gecmis.length > 0 ? (
        <Section title="Geçmiş">
          {gecmis.map((k) => (
            <KuponKarti key={k.id} k={k} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

function KuponKarti({ k }: { k: Kupon }) {
  const c = useColors();
  const { user } = useAuth();
  const { kullan } = useCark();
  const [acik, setAcik] = useState(false);
  const durum = kuponDurumu(k);
  const isletme = getBusiness(k.businessId);
  const gun = kalanGun(k);

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: durum === 'aktif' ? c.line : c.line,
        borderRadius: radius.lg,
        padding: space[4],
        gap: space[2],
        backgroundColor: durum === 'aktif' ? c.surfaceRaised : c.surfaceSunken,
        opacity: durum === 'aktif' ? 1 : 0.75,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] }}>
        <Text variant="title3" style={{ flex: 1 }}>
          {k.baslik}
        </Text>
        {durum === 'aktif' ? (
          <Badge label={gun <= 1 ? 'Son gün' : `${gun} gün kaldı`} tone={gun <= 2 ? 'warning' : 'success'} />
        ) : (
          <Badge label={durum === 'kullanildi' ? 'Kullanıldı' : 'Süresi doldu'} tone="neutral" />
        )}
      </View>
      {isletme ? (
        <Button
          title={isletme.name}
          variant="text"
          size="sm"
          style={{ alignSelf: 'flex-start' }}
          onPress={() => router.push({ pathname: '/isletme/[slug]', params: { slug: isletme.slug } })}
        />
      ) : null}

      {durum === 'aktif' ? (
        acik ? (
          <View style={{ gap: space[3], alignItems: 'center', backgroundColor: c.brandWash, borderRadius: radius.lg, padding: space[4] }}>
            <Text variant="caption" color="inkMuted">
              Kasada bu kodu göster
            </Text>
            <Text variant="display" color="brandInk" selectable style={{ letterSpacing: 2 }}>
              {k.kod}
            </Text>
            <Button
              title="Kullandım"
              variant="outline"
              size="sm"
              onPress={() => {
                if (user) kullan(user.id, k.id);
                haptics.success();
              }}
            />
          </View>
        ) : (
          <Button title="Ödülü kullan" onPress={() => setAcik(true)} />
        )
      ) : null}
    </View>
  );
}
