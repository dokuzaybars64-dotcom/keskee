/**
 * "Yakınımda" için konum. İzin yalnızca kullanıcı süzgeci açınca, uygulama açıkken istenir;
 * konum saklanmaz ve hiçbir yere gönderilmez, yalnızca mesafe hesabında kullanılır.
 */
import * as Location from 'expo-location';
import { useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';

export type Konum = { lat: number; lng: number };
type Durum = 'kapali' | 'bekliyor' | 'acik';

export function useKonum() {
  const [durum, setDurum] = useState<Durum>('kapali');
  const [konum, setKonum] = useState<Konum | null>(null);

  const ac = async () => {
    setDurum('bekliyor');
    try {
      let izin = await Location.getForegroundPermissionsAsync();
      if (!izin.granted && izin.canAskAgain) izin = await Location.requestForegroundPermissionsAsync();
      if (!izin.granted) {
        setDurum('kapali');
        Alert.alert(
          'Konum izni yok',
          'İzin vermezsen kampanyaları ilçene göre göstermeye devam ederiz. İstersen Ayarlar’dan keskee için konumu açabilirsin.',
          Platform.OS === 'web' ? [{ text: 'Tamam' }] : [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Ayarlar’ı aç', onPress: () => Linking.openSettings() }],
        );
        return;
      }
      // Önce son bilinen konum (hızlı), sonra güncel konum.
      const son = await Location.getLastKnownPositionAsync().catch(() => null);
      if (son) {
        setKonum({ lat: son.coords.latitude, lng: son.coords.longitude });
        setDurum('acik');
      }
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setKonum({ lat: p.coords.latitude, lng: p.coords.longitude });
      setDurum('acik');
    } catch {
      setDurum((d) => (d === 'acik' ? d : 'kapali'));
      setKonum((k) => {
        if (!k) Alert.alert('Konum alınamadı', 'Konum servisleri kapalı olabilir. Biraz sonra yeniden dene.');
        return k;
      });
    }
  };

  const kapat = () => {
    setDurum('kapali');
    setKonum(null);
  };

  return { durum, konum, ac, kapat, acik: durum === 'acik' && !!konum };
}
