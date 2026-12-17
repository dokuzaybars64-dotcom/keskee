import { Redirect, router, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { YayinDugmesi, YayinRozeti } from '@/components/yonetici/bolge-yayin';
import { ilAra, iller, toplamIlce, type Il } from '@/data/turkiye';
import { ozelMiktarSayisi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeIsletmeleri } from '@/ekosistem/bolge';
import { useAuth } from '@/lib/auth';
import { radius, space, useColors } from '@/theme';

/** Yönetici: 81 il. Ada ya da plakaya göre aranır; ile dokununca ilçeleri ve ayarları açılır. */
export default function Bolgeler() {
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const [q, setQ] = useState('');
  const [sadeceOzel, setSadeceOzel] = useState(false);
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  // İlin kendisinde ya da ilçelerinde özel miktar var mı.
  const ozelSayisi = (il: Il) => ozelMiktarSayisi(a, il.id) + il.ilceler.filter((x) => ozelMiktarSayisi(a, x.id) > 0).length;
  const liste = ilAra(q).filter((il) => !sadeceOzel || ozelSayisi(il) > 0);

  return (
    <Screen>
      <Text color="inkMuted">
        {iller.length} il, {toplamIlce} ilçe. Bir ilde ya da ilçede KeePara miktarlarını Türkiye genelinden farklı yapabilirsiniz; yazmadığınız miktarlar üstten gelir.
      </Text>
      <TextField label="İl ara" value={q} onChangeText={setQ} placeholder="Ad ya da plaka (ör. Amasya, 05)" autoCorrect={false} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Chip label="Tüm iller" selected={!sadeceOzel} onPress={() => setSadeceOzel(false)} />
        <Chip label="Özel miktarlı iller" selected={sadeceOzel} onPress={() => setSadeceOzel(true)} />
      </View>
      {liste.length === 0 ? <Text color="inkMuted">Sonuç yok.</Text> : null}
      <View style={{ gap: space[2] }}>
        {liste.map((il) => (
          <IlSatiri key={il.id} il={il} ozel={ozelSayisi(il)} />
        ))}
      </View>
    </Screen>
  );
}

function IlSatiri({ il, ozel }: { il: Il; ozel: number }) {
  const c = useColors();
  const isletme = bolgeIsletmeleri(il.id).length;
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, paddingHorizontal: space[4], paddingVertical: space[3], gap: space[2], backgroundColor: c.surfaceRaised }}>
    <PressableScale
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={`${il.ad}, ${il.ilceler.length} ilçe`}
      onPress={() => router.push(`/yonetici/bolge/${il.id}` as Href)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <Text variant="label" color="inkMuted" style={{ width: 24 }}>
        {String(il.plaka).padStart(2, '0')}
      </Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label">{il.ad}</Text>
        <Text variant="caption" color="inkMuted">
          {il.ilceler.length} ilçe{isletme ? ` · ${isletme} işletme` : ''}
        </Text>
      </View>
      {ozel ? <Badge label={`${ozel} özel`} tone="gold" /> : null}
      <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
    </PressableScale>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24 + space[3] }}>
      <YayinRozeti ilId={il.id} />
      <YayinDugmesi ilId={il.id} ad={il.ad} />
    </View>
    </View>
  );
}
