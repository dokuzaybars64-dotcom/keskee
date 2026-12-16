import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { paketAdi, type Paket } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useIsletmePaketi } from '@/lib/isletme-paketi';
import { radius, space, useColors } from '@/theme';

const paketler: Paket[] = ['ucretsiz', 'pro', 'pro-plus'];

/** İşletmem: mevcut paket ve bildirim hakkı; deneme için paket değiştirme (ödeme yok). */
export function PaketKarti() {
  const c = useColors();
  const { id, paket, ad, bildirimHakki } = useIsletmePaketi();
  const { isletmeGuncelle } = useAyarlar();

  return (
    <View
      style={{
        borderWidth: bildirimHakki ? 2 : 1,
        borderColor: bildirimHakki ? c.gold : c.line,
        borderRadius: radius.xl,
        padding: space[4],
        gap: space[3],
        backgroundColor: bildirimHakki ? c.goldSoft : c.surface,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="title3">Paketim</Text>
        <Badge label={ad} tone={bildirimHakki ? 'gold' : 'neutral'} />
      </View>
      <View style={{ flexDirection: 'row', gap: space[2], alignItems: 'flex-start' }}>
        <Icon ios={bildirimHakki ? 'bell.badge.fill' : 'bell.slash'} md={bildirimHakki ? 'notifications_active' : 'notifications_off'} size={18} color={bildirimHakki ? c.goldText : c.inkMuted} />
        <Text variant="bodySm" color={bildirimHakki ? 'goldText' : 'inkMuted'} style={{ flex: 1 }}>
          {bildirimHakki
            ? 'Yeni kampanyalarınız yayına girince müşterilere bildirim olarak gider.'
            : 'Pro veya Pro Plus’a geç: yeni kampanyaların müşterilere bildirim olarak gitsin.'}
        </Text>
      </View>
      {id ? (
        <View style={{ gap: space[2] }}>
          <Text variant="caption" color="inkMuted">
            Deneme: paketi değiştir (ödeme yok)
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {paketler.map((p) => (
              <Chip key={p} label={paketAdi[p]} selected={paket === p} onPress={() => isletmeGuncelle(id, { paket: p, paketBitis: undefined })} />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
