import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useRef, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Text } from '@/components/text';
import { haptics } from '@/lib/haptics';
import { kasaQrOku } from '@/lib/kasa-qr';
import { radius, space, useColors } from '@/theme';

const CERCEVE = 232;

/**
 * Kamerayla kasa QR'ını okur. Okunan QR kampanyanın işletmesine aitse `onOkundu` çağrılır;
 * değilse alttaki şeritte nedeni yazar ve okumaya devam eder. Kamera izni yoksa ya da web'de
 * `onElle` ile kodu elle yazma adımına geçilir.
 */
export function QrOkuyucu({
  businessId,
  baslik,
  altBaslik,
  onOkundu,
  onElle,
  onKapat,
}: {
  businessId: string;
  baslik: string;
  altBaslik: string;
  onOkundu: () => void;
  onElle: () => void;
  onKapat: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [izin, izinIste] = useCameraPermissions();
  const [hata, setHata] = useState<string | undefined>();
  const bitti = useRef(false);
  const sonHata = useRef<{ veri: string; zaman: number } | null>(null);

  const okundu = ({ data }: BarcodeScanningResult) => {
    if (bitti.current) return;
    const r = kasaQrOku(data, businessId);
    if (r.ok) {
      bitti.current = true;
      haptics.success();
      onOkundu();
      return;
    }
    // Aynı yanlış QR saniyede onlarca kez okunur: uyarıyı bir kez titret.
    const s = sonHata.current;
    if (!s || s.veri !== data || Date.now() - s.zaman > 2500) haptics.medium();
    sonHata.current = { veri: data, zaman: Date.now() };
    setHata(r.neden);
  };

  const ust = (
    <View style={{ position: 'absolute', top: insets.top + space[2], left: space[4], right: space[4], flexDirection: 'row', alignItems: 'flex-start', gap: space[3] }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title2" style={{ color: '#fff' }}>
          {baslik}
        </Text>
        <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.78)' }}>
          {altBaslik}
        </Text>
      </View>
      <PressableScale accessibilityRole="button" accessibilityLabel="Kapat" hitSlop={10} haptic="light" onPress={onKapat} style={{ width: 36, height: 36, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon ios="xmark" md="close" size={18} color="#fff" />
      </PressableScale>
    </View>
  );

  // İzin bilgisi gelene kadar karanlık ekran.
  if (Platform.OS !== 'web' && !izin) return <View style={{ flex: 1, backgroundColor: '#0d0a0b' }}>{ust}</View>;

  if (Platform.OS === 'web' || !izin?.granted) {
    const sorulabilir = Platform.OS !== 'web' && izin?.canAskAgain !== false;
    return (
      <View style={{ flex: 1, backgroundColor: '#0d0a0b' }}>
        {ust}
        <View style={{ flex: 1, justifyContent: 'center', padding: space[6], gap: space[4] }}>
          <Icon ios="camera" md="photo_camera" size={34} color="rgba(255,255,255,0.7)" />
          <Text variant="title2" style={{ color: '#fff' }}>
            {Platform.OS === 'web' ? 'Kamera burada açılmıyor' : sorulabilir ? 'QR’ı okutmak için kamera gerekiyor' : 'Kamera izni kapalı'}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.78)' }}>
            {Platform.OS === 'web'
              ? 'QR’ın altındaki 6 haneli kasa kodunu yazarak da kullanabilirsin.'
              : sorulabilir
                ? 'Kamerayı yalnızca bu ekranda, kasadaki kodu okumak için açıyoruz. Fotoğraf çekilmez, kaydedilmez.'
                : 'İzni Ayarlar’dan açabilir ya da QR’ın altındaki 6 haneli kasa kodunu yazabilirsin.'}
          </Text>
          {Platform.OS === 'web' ? null : sorulabilir ? (
            <Button title="Kameraya izin ver" size="lg" onPress={() => void izinIste()} />
          ) : (
            <Button title="Ayarlar’ı aç" size="lg" onPress={() => void Linking.openSettings()} />
          )}
          <Button title="Kasa kodunu yaz" variant={Platform.OS === 'web' ? 'primary' : 'text'} size={Platform.OS === 'web' ? 'lg' : 'md'} onPress={onElle} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={okundu} />

      {/* Çerçeve: dört köşe; ortası boş, gerisi hafif karartılmış */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: CERCEVE, height: CERCEVE, boxShadow: '0 0 0 2000px rgba(13,10,11,0.55)', borderRadius: radius.md }}>
          {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
            <Kose key={k} konum={k} renk={hata ? c.gold : '#fff'} />
          ))}
        </View>
        <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.85)', marginTop: space[4], textAlign: 'center', paddingHorizontal: space[8] }}>
          Kasadaki keskee QR’ını çerçeveye getir
        </Text>
      </View>

      {ust}

      <View style={{ position: 'absolute', left: space[4], right: space[4], bottom: insets.bottom + space[4], gap: space[2] }}>
        {hata ? (
          <View style={{ backgroundColor: c.goldSoft, borderRadius: radius.md, padding: space[3] }}>
            <Text variant="bodySm" color="goldText">
              {hata}
            </Text>
          </View>
        ) : null}
        <PressableScale accessibilityRole="button" haptic="light" onPress={onElle} style={{ alignSelf: 'center', paddingVertical: space[3], paddingHorizontal: space[4] }}>
          <Text variant="label" style={{ color: '#fff', textDecorationLine: 'underline' }}>
            Okumuyor mu? Kasa kodunu yaz
          </Text>
        </PressableScale>
      </View>
    </View>
  );
}

/** Çerçeve köşesi: 28 px kollu ince L. */
function Kose({ konum, renk }: { konum: 'tl' | 'tr' | 'bl' | 'br'; renk: string }) {
  const kol = 28;
  const k = 3;
  const ust = konum[0] === 't';
  const sol = konum[1] === 'l';
  return (
    <View
      style={{
        position: 'absolute',
        width: kol,
        height: kol,
        [ust ? 'top' : 'bottom']: -k,
        [sol ? 'left' : 'right']: -k,
        borderColor: renk,
        borderTopWidth: ust ? k : 0,
        borderBottomWidth: ust ? 0 : k,
        borderLeftWidth: sol ? k : 0,
        borderRightWidth: sol ? 0 : k,
        [`border${ust ? 'Top' : 'Bottom'}${sol ? 'Left' : 'Right'}Radius`]: radius.md,
      }}
    />
  );
}
