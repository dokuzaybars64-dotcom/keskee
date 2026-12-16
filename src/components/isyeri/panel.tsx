import { Redirect, router, type Href } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { PhotoBox } from '@/components/photo-box';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { businessesOfOwner, campaignsOfBusiness, formatDate, getDistrict, isLive, type CampaignStatus } from '@/data';
import { useAuth } from '@/lib/auth';
import { radius, space, useColors } from '@/theme';

const statusBadge: Record<CampaignStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'info' }> = {
  yayinda: { label: 'Yayında', tone: 'success' },
  'onay-bekliyor': { label: 'Onay bekliyor', tone: 'warning' },
  taslak: { label: 'Taslak', tone: 'info' },
  'suresi-doldu': { label: 'Süresi doldu', tone: 'neutral' },
};

/** İş yeri paneli. `embedded`: İş yeri sekmesinin içinde; çıkışta sayfa değiştirmez. */
export function BusinessPanel({ embedded = false }: { embedded?: boolean }) {
  const c = useColors();
  const { user, signOut } = useAuth();
  if (!user || user.role !== 'isyeri') return <Redirect href="/isyeri/giris" />;

  const b = businessesOfOwner(user.id)[0];
  if (!b) return <Screen><Text>Hesabınıza bağlı işletme bulunamadı.</Text></Screen>;
  const all = campaignsOfBusiness(b.id, false);
  const live = all.filter(isLive).length;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: space[4], alignItems: 'center' }}>
        <View style={{ width: 72, borderRadius: radius.lg, overflow: 'hidden' }}>
          <PhotoBox tone={b.photoTones[0]} ratio={1} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title2">{b.name}</Text>
          <Text variant="bodySm" color="inkMuted">{getDistrict(b.districtId)?.name}</Text>
          {b.premium ? <Badge label="Premium üye" tone="gold" /> : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: space[3] }}>
        <Stat label="Yayında" value={live} />
        <Stat label="Onay bekleyen" value={all.filter((k) => k.status === 'onay-bekliyor').length} />
        <Stat label="Fotoğraf" value={b.photoTones.length} />
      </View>

      <Button title="Yeni kampanya ekle" size="lg" onPress={() => router.push('/isyeri/kampanya-yeni')} />

      <Section title="Kampanyalarım">
        {all.map((k) => {
          const s = statusBadge[k.status];
          return (
            <View key={k.id} style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[1] }}>
              <Badge label={s.label} tone={s.tone} />
              <Text variant="title3">{k.title}</Text>
              <Text variant="caption" color="inkMuted">{formatDate(k.startsAt)} - {formatDate(k.endsAt)}</Text>
            </View>
          );
        })}
      </Section>

      <Section title="İşletme profili">
        <Text color="inkMuted">Açıklama, adres, çalışma saatleri ve fotoğraf yükleme arka uç bağlandığında burada düzenlenecek.</Text>
        <Button title="Profili görüntüle" variant="outline" onPress={() => router.push({ pathname: '/isletme/[slug]', params: { slug: b.slug } })} />
      </Section>

      <Button title="Çıkış yap" variant="text" onPress={() => { signOut(); if (!embedded) router.replace('/' as Href); }} />
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.brandWash, borderRadius: radius.lg, padding: space[3], gap: 2 }}>
      <Text variant="title1" color="brandText">{value}</Text>
      <Text variant="caption" color="inkMuted">{label}</Text>
    </View>
  );
}
