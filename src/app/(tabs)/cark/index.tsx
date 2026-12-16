import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/button';
import { Carki, DONUS_SURESI, type CarkiRef } from '@/components/cark/carki';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { getBusiness } from '@/data';
import { useAuth } from '@/lib/auth';
import { dilimSec, kuponDurumu, sonrakiHakMetni, useCark, type Kupon } from '@/lib/cark';
import { haptics } from '@/lib/haptics';
import { radius, shadow, space, useColors } from '@/theme';

type Sonuc = { kupon: Kupon | null };

/** Haftalık ücretsiz çark: her müşteriye haftada 1 hak. */
export default function CarkEkrani() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { hesap, hakVar, kaydet, hakkiYenile } = useCark();
  const carki = useRef<CarkiRef>(null);
  const [donuyor, setDonuyor] = useState(false);
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [, setSaat] = useState(0);
  const boyut = Math.min(width - space[4] * 2, 340);
  const hak = hakVar(user?.id);
  const aktif = hesap(user?.id).kuponlar.filter((k) => kuponDurumu(k) === 'aktif').length;

  // Geri sayım dakikada bir yenilensin.
  useEffect(() => {
    const t = setInterval(() => setSaat((s) => s + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  const cevir = () => {
    if (!user || !hak || donuyor) return;
    const dilim = dilimSec();
    setDonuyor(true);
    haptics.medium();
    carki.current?.cevir(dilim);
    setTimeout(() => {
      const kupon = kaydet(user.id, dilim);
      setDonuyor(false);
      if (kupon) haptics.success();
      else haptics.light();
      setSonuc({ kupon });
    }, DONUS_SURESI + 150);
  };

  return (
    <Screen>
      <View style={{ gap: space[1] }}>
        <Text variant="title2" color="brandInk">
          Haftalık ücretsiz çark
        </Text>
        <Text color="inkMuted">Her hafta 1 ücretsiz çevirme hakkın var. Anlaşmalı mekanlardan ödül kazan.</Text>
      </View>

      <View style={{ alignItems: 'center' }}>
        <Carki ref={carki} boyut={boyut} />
      </View>

      {!user ? (
        <View style={{ gap: space[2] }}>
          <Button title="Çevirmek için giriş yap" size="lg" onPress={() => router.push('/giris')} />
          <Text variant="caption" color="inkMuted" style={{ textAlign: 'center' }}>
            Hesabın yoksa ücretsiz kayıt olabilirsin.
          </Text>
        </View>
      ) : hak || donuyor ? (
        <View style={[{ borderRadius: radius.pill }, !donuyor && shadow.brand]}>
          <Button title={donuyor ? 'Çark dönüyor…' : 'Çarkı çevir'} size="lg" icon={{ ios: 'sparkles', md: 'auto_awesome' }} disabled={donuyor} onPress={cevir} />
        </View>
      ) : (
        <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[4], gap: space[1], alignItems: 'center' }}>
          <Icon ios="clock" md="schedule" color={c.inkMuted} />
          <Text variant="label">Bu haftanın hakkını kullandın</Text>
          <Text variant="bodySm" color="inkMuted">
            Sonraki ücretsiz çarkın: {sonrakiHakMetni()}
          </Text>
        </View>
      )}

      {user ? (
        <PressableScale
          haptic="light"
          accessibilityRole="button"
          onPress={() => router.push('/oduller' as Href)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4] }}>
          <Icon ios="gift.fill" md="redeem" color={c.brand} />
          <View style={{ flex: 1 }}>
            <Text variant="title3">Ödüllerim</Text>
            <Text variant="caption" color="inkMuted">
              {aktif > 0 ? `${aktif} kullanılabilir ödülün var` : 'Kazandığın ödüller burada'}
            </Text>
          </View>
          <Icon ios="chevron.right" md="chevron_right" color={c.inkMuted} size={18} />
        </PressableScale>
      ) : null}

      {__DEV__ && user && !hak && !donuyor ? (
        <Button title="Deneme: hakkı yenile" variant="text" size="sm" onPress={() => hakkiYenile(user.id)} />
      ) : null}

      <SonucPenceresi sonuc={sonuc} kapat={() => setSonuc(null)} />
    </Screen>
  );
}

function SonucPenceresi({ sonuc, kapat }: { sonuc: Sonuc | null; kapat: () => void }) {
  const c = useColors();
  const kupon = sonuc?.kupon;
  const isletme = kupon ? getBusiness(kupon.businessId) : undefined;
  return (
    <Modal visible={!!sonuc} transparent animationType="fade" onRequestClose={kapat}>
      <View style={{ flex: 1, backgroundColor: c.scrim, justifyContent: 'center', padding: space[6] }}>
        <View style={{ backgroundColor: c.surface, borderRadius: radius.xl, padding: space[6], gap: space[3], alignItems: 'center' }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: kupon ? c.goldSoft : c.surfaceSunken,
            }}>
            <Icon ios={kupon ? 'gift.fill' : 'arrow.clockwise'} md={kupon ? 'redeem' : 'refresh'} size={30} color={kupon ? c.goldText : c.inkMuted} />
          </View>
          {kupon ? (
            <>
              <Text variant="title1" color="brandInk">
                Kazandın!
              </Text>
              <Text variant="title3" style={{ textAlign: 'center' }}>
                {kupon.baslik}
              </Text>
              {isletme ? <Text color="inkMuted">{isletme.name}</Text> : null}
              <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
                Ödülünü 7 gün içinde kullan. Mekanda kasaya kodunu göstermen yeterli.
              </Text>
              <View style={{ alignSelf: 'stretch', gap: space[2], marginTop: space[2] }}>
                <Button
                  title="Ödüllerime git"
                  size="lg"
                  onPress={() => {
                    kapat();
                    router.push('/oduller' as Href);
                  }}
                />
                <Button title="Kapat" variant="text" onPress={kapat} />
              </View>
            </>
          ) : (
            <>
              <Text variant="title2">Bu sefer olmadı</Text>
              <Text color="inkMuted" style={{ textAlign: 'center' }}>
                Gelecek hafta yeni bir ücretsiz hakkın olacak.
              </Text>
              <Button title="Tamam" style={{ alignSelf: 'stretch', marginTop: space[2] }} onPress={kapat} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
