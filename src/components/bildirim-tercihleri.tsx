import { Switch, View } from 'react-native';

import { useBildirim, type BildirimKapsami } from '@/lib/bildirim';
import { radius, space, useColors } from '@/theme';
import { Chip } from './chip';
import { Icon } from './icon';
import { Text } from './text';

const kapsamlar: { id: BildirimKapsami; label: string }[] = [
  { id: 'favoriler', label: 'Sadece favori mekanlarım' },
  { id: 'ilce', label: 'İlçemdeki tüm yeni kampanyalar' },
];

/** Müşterinin kampanya bildirimi tercihi (Hesabım > Bildirimler). */
export function BildirimTercihleri() {
  const c = useColors();
  const { tercih, ac, kapsamSec } = useBildirim();
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.xl, padding: space[4], gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <Icon ios="bell.fill" md="notifications" color={tercih.acik ? c.brand : c.inkMuted} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="label">Kampanya bildirimleri</Text>
          <Text variant="caption" color="inkMuted">
            Mekanlar yeni kampanya yayınlayınca haber ver.
          </Text>
        </View>
        <Switch value={tercih.acik} onValueChange={(v) => void ac(v)} trackColor={{ true: c.brand }} accessibilityLabel="Kampanya bildirimleri" />
      </View>
      {tercih.acik ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {kapsamlar.map((k) => (
            <Chip key={k.id} label={k.label} selected={tercih.kapsam === k.id} onPress={() => kapsamSec(k.id)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
