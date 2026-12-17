import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Share, View } from 'react-native';

import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { Adim, GorselAlani, IsletmeSecici } from '@/components/ekosistem/keepara';
import { OnizlemeNotu } from '@/components/ekosistem/plan';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { getBusiness, getDistrict } from '@/data';
import { bolgeKazanimi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeOf } from '@/ekosistem/cuzdan';
import { useKanitlar, type KanitTuru } from '@/ekosistem/kanitlar';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme';

/**
 * Google Haritalar yorumu ya da Instagram hikayesi için ekran görüntüsü gönderimi.
 * Uygulama dışındaki paylaşımlar otomatik doğrulanamadığından coin yönetici onayıyla verilir.
 */
export default function KanitGonder() {
  const { tur: p } = useLocalSearchParams<{ tur?: string }>();
  const tur: KanitTuru = p === 'instagram' ? 'instagram' : 'harita';
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { gonder, gonderebilirMi } = useKanitlar();
  const [businessId, setBusinessId] = useState<string>();
  const [foto, setFoto] = useState(false);
  const [gorsel, setGorsel] = useState<string>();
  const [link, setLink] = useState('');
  const [hata, setHata] = useState<string>();
  if (!user || user.role !== 'musteri') return <Redirect href="/giris" />;

  const isletme = businessId ? getBusiness(businessId) : undefined;
  // Haritalar yorumunda miktar işletmenin bölgesinden, hikayede kullanıcının bölgesinden.
  const bolge = tur === 'harita' ? bolgeOf(isletme?.districtId) : bolgeOf(user.districtId);
  const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const durum = gonderebilirMi(user.id, tur, businessId);
  const coin = a.coin.ad;

  const haritadaAc = () => {
    if (!isletme) return;
    const q = encodeURIComponent([isletme.name, isletme.address, getDistrict(isletme.districtId)?.name, 'Amasya'].filter(Boolean).join(' '));
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`).catch(() => Alert.alert('Açılamadı', 'Google Haritalar açılamadı.'));
  };

  const instagramAc = () =>
    Linking.openURL('instagram://story-camera').catch(() => Linking.openURL('https://www.instagram.com/').catch(() => Alert.alert('Açılamadı', 'Instagram açılamadı.')));

  const paylasimMetni = `Amasya’daki kampanyaları keskee’de buluyorum ${a.keepara.instagramHesabi}${a.keepara.paylasimLinki ? ` ${a.keepara.paylasimLinki}` : ''}`;

  const gonderBas = () => {
    const r = gonder({
      tur,
      userId: user.id,
      userName: user.name,
      businessId: tur === 'harita' ? businessId : undefined,
      foto: tur === 'harita' ? foto : undefined,
      link: link.trim() || undefined,
      gorsel: gorsel ?? '',
      bolge: tur === 'instagram' ? bolge : undefined,
    });
    if ('hata' in r) {
      haptics.medium();
      return setHata(r.hata);
    }
    haptics.success();
    Alert.alert('Gönderildi', `Ekran görüntün kontrol edilecek. Onaylanınca ${coin} hesabına eklenir; durumunu ${coin} sekmesindeki “Gönderilerim”de görebilirsin.`, [
      { text: 'Tamam', onPress: () => router.back() },
    ]);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: tur === 'harita' ? 'Google Haritalar yorumu' : 'Instagram hikayesi' }} />
      <OnizlemeNotu
        metin={
          tur === 'harita'
            ? `Google’daki yorumları otomatik göremiyoruz. Yorumunun ekran görüntüsünü gönder; ekibimiz kontrol edince +${k.yorum} ${coin}${k.haritaFoto > 0 ? `, fotoğraf da eklediysen +${k.haritaFoto} daha` : ''} hesabına eklenir.`
            : `Instagram hikayelerini otomatik göremiyoruz. Hikayenin ekran görüntüsünü gönder; ekibimiz kontrol edince +${k.instagramHikaye} ${coin} hesabına eklenir.`
        }
      />
      {!durum.ok && (tur === 'instagram' || !businessId) ? <Text color="danger">{durum.neden}</Text> : null}

      {tur === 'harita' ? (
        <>
          <Adim no={1} baslik="Yorum yaptığın işletmeyi seç">
            <IsletmeSecici
              deger={businessId}
              onChange={(id) => {
                setBusinessId(id);
                setHata(undefined);
              }}
            />
            {businessId && !durum.ok ? <Text color="danger">{durum.neden}</Text> : null}
          </Adim>
          <Adim no={2} baslik="Google Haritalar’da yorumunu yaz">
            <Text variant="bodySm" color="inkMuted">
              Gerçek deneyimini anlat; puan zorunlu değil, olumsuz yorumlar da kabul edilir. İstersen fotoğraf ekle.
            </Text>
            <Button title="Google Haritalar’da aç" variant="secondary" icon={{ ios: 'map', md: 'map' }} disabled={!isletme} onPress={haritadaAc} />
            {k.haritaFoto > 0 ? <Checkbox checked={foto} onChange={setFoto} label={`Yoruma fotoğraf da ekledim (+${k.haritaFoto})`} /> : null}
          </Adim>
          <Adim no={3} baslik="Ekran görüntüsünü ekle">
            <GorselAlani uri={gorsel} onChange={setGorsel} aciklama="Yorumunun (ve fotoğrafının) adınla birlikte göründüğü ekran görüntüsü." />
            <TextField label="Yorumun bağlantısı (isteğe bağlı)" value={link} onChangeText={setLink} placeholder="Haritalar > Paylaş > Bağlantıyı kopyala" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          </Adim>
        </>
      ) : (
        <>
          <Adim no={1} baslik="Hikayende paylaş">
            <Text variant="bodySm" color="inkMuted">
              Hikayende keskee’den bir ekran ya da kampanya paylaş ve {a.keepara.instagramHesabi} hesabını etiketle. Hikayen en az 24 saat yayında kalmalı ve hesabın gizli olmamalı.
            </Text>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Button title="Instagram’ı aç" variant="secondary" size="sm" style={{ flex: 1 }} icon={{ ios: 'camera', md: 'photo_camera' }} onPress={instagramAc} />
              <Button title="Metni paylaş" variant="outline" size="sm" style={{ flex: 1 }} icon={{ ios: 'square.and.arrow.up', md: 'share' }} onPress={() => Share.share({ message: paylasimMetni }).catch(() => {})} />
            </View>
          </Adim>
          <Adim no={2} baslik="Ekran görüntüsünü ekle">
            <GorselAlani uri={gorsel} onChange={setGorsel} aciklama={`Hikayende ${a.keepara.instagramHesabi} etiketinin ve kullanıcı adının göründüğü ekran görüntüsü.`} />
            <TextField label="Instagram kullanıcı adın (isteğe bağlı)" value={link} onChangeText={setLink} placeholder="@kullaniciadi" autoCapitalize="none" autoCorrect={false} />
          </Adim>
        </>
      )}

      {hata ? <Text color="danger">{hata}</Text> : null}
      <Button title="Onaya gönder" size="lg" disabled={!gorsel || (tur === 'harita' && !businessId) || !durum.ok} onPress={gonderBas} />
      <Text variant="caption" color="inkMuted">
        {tur === 'harita'
          ? `Her işletmeden bir kez, haftada en fazla ${a.kazanim.haritaHaftalik} gönderi. Başkasının yorumu, kopya ya da düzenlenmiş görüntüler reddedilir.`
          : `Haftada en fazla ${a.kazanim.instagramHaftalik} hikaye. Silinen hikaye, kopya ya da düzenlenmiş görüntüler reddedilir.`}
        {durum.ok ? ` Bu hafta kalan hakkın: ${durum.kalan}.` : ''}
      </Text>
    </Screen>
  );
}
