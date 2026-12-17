import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import type { Business, Campaign } from '@/data';
import { coinYaz } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useCuzdan } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

const tekKullanimlikKod = () => String(Math.floor(100000 + Math.random() * 900000));

type Adim = 'qr' | 'kod' | 'sonuc';

/**
 * Kampanya kullanımı (ÖNİZLEME). Doğrulama modu işletme ayarından gelir: yalnızca işyerinin QR kodu
 * ya da QR + müşterinin tek kullanımlık kodu. Kamera ile okutma ve kasiyer onayı sunucu bağlanınca
 * gerçek olacak; şimdilik adımlar elle geçilir. Kullanım coin kazandırır (günlük limitlerle).
 */
export function KampanyaKullan({ business, campaign, buyuk }: { business: Business; campaign: Campaign; /** Kampanya sayfasındaki tam genişlik ana buton. */ buyuk?: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar, isletmeAyari } = useAyarlar();
  const { kazan } = useCuzdan();
  const [acik, setAcik] = useState(false);
  const [adim, setAdim] = useState<Adim>('qr');
  const [kod, setKod] = useState('');
  const [sonuc, setSonuc] = useState<{ miktar?: number; hata?: string }>({});
  const mod = isletmeAyari(business.id).dogrulama;

  // Kampanya kullanımı yalnızca keskee üyesi işletmelerde (sahibi olan) ve müşteri hesabında.
  if (!business.ownerId || (user && user.role !== 'musteri')) return null;

  const ac = () => {
    if (!user) return router.push('/giris');
    setAdim('qr');
    setSonuc({});
    setAcik(true);
  };

  const tamamla = () => {
    if (!user) return;
    const r = kazan(user.id, 'kampanya', { businessId: business.id, aciklama: `Kampanya: ${business.name}` });
    setSonuc('miktar' in r ? { miktar: r.miktar } : { hata: r.hata });
    setAdim('sonuc');
    haptics.success();
  };

  return (
    <>
      {buyuk ? (
        <Button title={user ? 'Kampanyayı kullan' : 'Kullanmak için giriş yap'} size="lg" icon={{ ios: 'qrcode.viewfinder', md: 'qr_code_scanner' }} onPress={ac} />
      ) : (
        <Button title={user ? 'Kampanyayı kullan' : 'Kullanmak için giriş yap'} variant="secondary" size="sm" style={{ alignSelf: 'flex-start', marginTop: space[1] }} onPress={ac} />
      )}
      <Modal visible={acik} transparent animationType="fade" onRequestClose={() => setAcik(false)}>
        <View style={{ flex: 1, backgroundColor: c.scrim, justifyContent: 'center', padding: space[6] }}>
          <View style={{ backgroundColor: c.surface, borderRadius: radius.xl, padding: space[6], gap: space[3], alignItems: 'center' }}>
            <Text variant="caption" color="inkMuted" style={{ textAlign: 'center' }}>
              {business.name} · {campaign.title}
            </Text>

            {adim === 'qr' ? (
              <>
                <Daire ios="qrcode.viewfinder" md="qr_code_scanner" />
                <Text variant="title2" style={{ textAlign: 'center' }}>
                  Kasadaki QR kodu okut
                </Text>
                <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
                  {mod === 'qr' ? 'İşyerinin keskee QR kodunu okutman yeterli.' : 'Önce QR kodu okut, sonra ekranında çıkacak tek kullanımlık kodu kasiyere söyle.'}
                </Text>
                <Button
                  title="QR kodu okuttum (önizleme)"
                  size="lg"
                  style={{ alignSelf: 'stretch' }}
                  onPress={() => {
                    haptics.light();
                    if (mod === 'qr-kod') {
                      setKod(tekKullanimlikKod());
                      setAdim('kod');
                    } else tamamla();
                  }}
                />
              </>
            ) : adim === 'kod' ? (
              <>
                <Daire ios="number" md="pin" />
                <Text variant="title3">Kasiyere bu kodu söyle</Text>
                <Text variant="display" color="brandInk" selectable style={{ letterSpacing: 6 }}>
                  {kod}
                </Text>
                <Text variant="caption" color="inkMuted">
                  Tek kullanımlık; 5 dakika geçerli.
                </Text>
                <Button title="Kasiyer onayladı (önizleme)" size="lg" style={{ alignSelf: 'stretch' }} onPress={tamamla} />
              </>
            ) : (
              <>
                <Daire ios="checkmark.circle.fill" md="check_circle" />
                <Text variant="title2">Kampanya kullanıldı</Text>
                {sonuc.miktar ? (
                  <Text variant="title3" color="goldText">
                    +{coinYaz(ayarlar, sonuc.miktar)}
                  </Text>
                ) : (
                  <Text variant="bodySm" color="inkMuted" style={{ textAlign: 'center' }}>
                    {sonuc.hata}
                  </Text>
                )}
              </>
            )}

            <Button title={adim === 'sonuc' ? 'Tamam' : 'Vazgeç'} variant={adim === 'sonuc' ? 'primary' : 'text'} style={{ alignSelf: 'stretch' }} onPress={() => setAcik(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

function Daire({ ios, md }: { ios: 'qrcode.viewfinder' | 'number' | 'checkmark.circle.fill'; md: 'qr_code_scanner' | 'pin' | 'check_circle' }) {
  const c = useColors();
  return (
    <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: c.brandWash }}>
      <Icon ios={ios} md={md} size={30} color={c.brandText} />
    </View>
  );
}
