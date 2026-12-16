import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { HesapDurumu, KampanyaSatiri, TalepSatiri, useKampanyalarim, useTaleplerim } from '@/components/isyeri/ortak';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { useIsletmePaketi } from '@/lib/isletme-paketi';
import { radius, space, useColors } from '@/theme';

/** İş yerinin tüm kampanyaları ve yeni kampanya düğmesi. */
export default function Kampanyalarim() {
  const c = useColors();
  const { durum } = useIsletmeHesabi();
  const { bildirimHakki, ad } = useIsletmePaketi();
  const all = useKampanyalarim();
  const yeni = useTaleplerim();
  return (
    <Screen>
      <HesapDurumu />
      <Button
        title={durum === 'onayli' ? 'Yeni kampanya oluştur' : 'Taslak kampanya hazırla'}
        icon={{ ios: 'plus', md: 'add' }}
        onPress={() => router.push('/isyeri/kampanya-yeni')}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], backgroundColor: bildirimHakki ? c.brandWash : c.surfaceSunken, borderRadius: radius.lg, padding: space[3] }}>
        <Icon ios={bildirimHakki ? 'bell.badge.fill' : 'bell.slash'} md={bildirimHakki ? 'notifications_active' : 'notifications_off'} size={18} color={bildirimHakki ? c.brand : c.inkMuted} />
        <Text variant="caption" color={bildirimHakki ? 'brandText' : 'inkMuted'} style={{ flex: 1 }}>
          {bildirimHakki
            ? `${ad} paketiniz: yeni kampanyalarınız yayına girince müşterilere bildirim olarak gider.`
            : 'Ücretsiz pakette bildirim yok. Pro’ya geçince yeni kampanyalarınız müşterilere bildirim olarak gider.'}
        </Text>
      </View>
      {all.length === 0 && yeni.length === 0 ? (
        <Text color="inkMuted">Henüz kampanyanız yok.</Text>
      ) : (
        <View style={{ gap: space[3] }}>
          {yeni.map((t) => (
            <TalepSatiri key={t.id} t={t} />
          ))}
          {all.map((k) => (
            <KampanyaSatiri key={k.id} k={k} />
          ))}
        </View>
      )}
    </Screen>
  );
}
