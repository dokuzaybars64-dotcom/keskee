import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Text } from '@/components/text';
import { bolgeYayinda } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

type Props = { ilId: string; ilceId?: string; ad: string };

export function YayinRozeti({ ilId, ilceId }: Omit<Props, 'ad'>) {
  const { ayarlar: a } = useAyarlar();
  const acik = bolgeYayinda(a, ilId, ilceId);
  return <Badge label={acik ? 'Yayında' : 'Yayında değil'} tone={acik ? 'success' : 'neutral'} />;
}

/**
 * İl ya da ilçe için "Yayına al" / "Yayından kaldır". Yayına alma tek dokunuş; kaldırma önce onay sorar.
 * (Onay kendi penceremizde: Alert.alert web'de açılmıyor.)
 */
export function YayinDugmesi({ ilId, ilceId, ad }: Props) {
  const c = useColors();
  const { ayarlar: a, guncelle } = useAyarlar();
  const [onay, setOnay] = useState(false);
  const acik = bolgeYayinda(a, ilId, ilceId);

  const yaz = (v: boolean) => {
    guncelle((s) => ({ ...s, yayin: { ...s.yayin, [ilceId ?? ilId]: v } }));
    haptics.success();
    setOnay(false);
  };

  // İl kapalıyken ilçe tek başına açılamaz.
  if (ilceId && !bolgeYayinda(a, ilId)) {
    return (
      <Text variant="caption" color="inkMuted">
        Önce ili yayına alın
      </Text>
    );
  }

  return (
    <>
      <Button title={acik ? 'Yayından kaldır' : 'Yayına al'} variant={acik ? 'outline' : 'secondary'} size="sm" onPress={() => (acik ? setOnay(true) : yaz(true))} />
      <Modal visible={onay} transparent animationType="fade" onRequestClose={() => setOnay(false)}>
        <Pressable accessibilityLabel="Kapat" onPress={() => setOnay(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: space[5] }}>
          <Pressable style={{ width: '100%', maxWidth: 400, alignSelf: 'center', backgroundColor: c.surface, borderRadius: radius.lg, padding: space[5], gap: space[4] }}>
            <Text variant="title3">{ad} yayından kaldırılsın mı?</Text>
            <Text variant="bodySm" color="inkMuted">
              {ilceId
                ? 'Müşteriler bu ilçedeki mekanları ve kampanyaları görmez, ilçe seçicide “yakında” yazar.'
                : 'Bu ilin bütün ilçeleri de yayından kalkar. Müşteriler bu ildeki mekanları ve kampanyaları görmez, ilçe seçicide “yakında” yazar.'}{' '}
              Hiçbir şey silinmez, istediğiniz zaman yeniden yayına alabilirsiniz.
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: space[2] }}>
              <Button title="Vazgeç" variant="text" onPress={() => setOnay(false)} />
              <Button title="Yayından kaldır" onPress={() => yaz(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
