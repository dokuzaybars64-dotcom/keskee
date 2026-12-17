import { router, type Href } from 'expo-router';
import { Alert, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { bolgeKazanimi, gunAnahtari, gunEkle } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeOf, useBenimCuzdanim, useCuzdan } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/**
 * Ana sayfadaki KeePara şeridi: bakiye ve bugünkü giriş ödülü. Ödül alınmadıysa tek dokunuşla
 * alınır (sekme değiştirmeden, seri bozulmasın); alındıysa şerit tek satıra küçülür.
 * Giriş yoksa kayıt hediyesine çağırır.
 */
export function KeeParaSeridi() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { gunlukGirisAl } = useCuzdan();
  const { userId, cuzdan } = useBenimCuzdanim();
  const bolge = bolgeOf(user?.districtId);
  const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const coin = a.coin.ad;

  if (!userId) {
    return (
      <PressableScale
        accessibilityRole="link"
        haptic="light"
        onPress={() => router.push('/giris?mod=kayit' as Href)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
        <Text variant="numeralSm" color="goldText">
          +{k.kayit}
        </Text>
        <Text variant="bodySm" style={{ flex: 1 }}>
          Kayıt ol, {coin} hediyeni al. Her gün uğradıkça biriksin.
        </Text>
        <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
      </PressableScale>
    );
  }

  const bugun = gunAnahtari();
  const alindi = cuzdan.giris.son === bugun;
  const seri = alindi || cuzdan.giris.son === gunAnahtari(gunEkle(-1)) ? cuzdan.giris.seri : 0;
  const bakiye = cuzdan.bakiye.toLocaleString('tr-TR');

  const al = () => {
    const r = gunlukGirisAl(userId, bolge);
    if ('hata' in r) return Alert.alert('Alınamadı', r.hata);
    haptics.success();
    if (r.bonus > 0) Alert.alert('7 gün tamam!', `+${r.miktar} günlük ödül ve +${r.bonus} seri ödülü eklendi.`);
  };

  if (alindi) {
    return (
      <PressableScale
        accessibilityRole="link"
        accessibilityLabel={`${bakiye} ${coin}, ${seri} günlük seri. ${coin} sayfasını aç`}
        haptic="light"
        onPress={() => router.navigate('/keepara' as Href)}
        style={{ flexDirection: 'row', alignItems: 'baseline', gap: space[2], paddingVertical: space[2], borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
        <Text variant="title3" color="goldText">
          {bakiye}
        </Text>
        <Text variant="bodySm" color="goldText">
          {coin}
        </Text>
        <Text variant="bodySm" color="inkMuted" style={{ flex: 1 }} numberOfLines={1}>
          · {seri} günlük seri, yarın +{k.gunlukGiris}
        </Text>
        <Icon ios="chevron.right" md="chevron_right" size={14} color={c.inkMuted} />
      </PressableScale>
    );
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
      <PressableScale accessibilityRole="link" accessibilityLabel={`${bakiye} ${coin}`} haptic="light" onPress={() => router.navigate('/keepara' as Href)} style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space[2] }}>
          <Text variant="numeralSm" color="goldText">
            {bakiye}
          </Text>
          <Text variant="label" color="goldText">
            {coin}
          </Text>
        </View>
        <Text variant="bodySm" color="inkMuted">
          {seri > 0 ? `Bugünkü ödülün hazır, ${seri + 1}. gün` : 'Bugünkü ödülün hazır'}
        </Text>
      </PressableScale>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Bugünkü ödülü al, artı ${k.gunlukGiris} ${coin}`}
        haptic="light"
        onPress={al}
        style={{ backgroundColor: c.gold, borderRadius: radius.sm, paddingHorizontal: space[4], height: 40, justifyContent: 'center' }}>
        <Text variant="button" style={{ color: c.onGold }}>
          +{k.gunlukGiris} al
        </Text>
      </PressableScale>
    </View>
  );
}
