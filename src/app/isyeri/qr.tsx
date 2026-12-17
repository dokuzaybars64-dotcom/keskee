import * as Print from 'expo-print';
import { Redirect } from 'expo-router';
import { Alert, Platform, View } from 'react-native';

import { Button } from '@/components/button';
import { qrSvgMetni, QrKod } from '@/components/qr-kod';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { getDistrict } from '@/data';
import { useAuth } from '@/lib/auth';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { kasaKodu, kasaKoduYaz, kasaQrIcerigi } from '@/lib/kasa-qr';
import { radius, space, useColors } from '@/theme';

/** Kasaya konacak keskee QR'ı: ekranda gösterilir, A5 masa kartı olarak yazdırılır. */
export default function KasaQr() {
  const c = useColors();
  const { user } = useAuth();
  const { business, ad } = useIsletmeHesabi();
  if (!user || user.role !== 'isyeri') return <Redirect href="/giris" />;

  if (!business) {
    return (
      <Screen>
        <Text variant="title2">Kasa QR’ınız hazırlanıyor</Text>
        <Text color="inkMuted">Hesabınız onaylanıp mekan sayfanız açılınca kasaya koyacağınız QR burada görünür.</Text>
      </Screen>
    );
  }

  const icerik = kasaQrIcerigi(business.id);
  const kod = kasaKoduYaz(kasaKodu(business.id));

  const yazdir = async () => {
    try {
      await Print.printAsync({ html: masaKarti(ad, getDistrict(business.districtId)?.name ?? '', icerik, kod) });
    } catch {
      Alert.alert('Yazdırılamadı', 'Yazıcı ya da PDF kaydetme ekranı açılamadı. Bu ekranı kasaya gösterebilirsiniz.');
    }
  };

  return (
    <Screen>
      <Text color="inkMuted">
        Müşteri kampanyayı kullanırken bu kodu okutur; kampanya kullanılmış sayılır, müşteri ödülünü alır. Kasanın yanına, rahat okutulacak bir yere koyun.
      </Text>

      <View style={{ alignItems: 'center', gap: space[3], paddingVertical: space[5], borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: '#ffffff' }}>
        <Text variant="title3" style={{ color: '#141414' }}>
          {ad}
        </Text>
        <QrKod icerik={icerik} boyut={232} renk="#141414" zemin="#ffffff" />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text variant="caption" style={{ color: '#665d5c' }}>
            Kasa kodu
          </Text>
          <Text variant="numeralSm" style={{ color: '#141414', letterSpacing: 3 }}>
            {kod}
          </Text>
        </View>
      </View>

      {Platform.OS === 'web' ? null : <Button title="Masa kartı olarak yazdır" size="lg" icon={{ ios: 'printer', md: 'print' }} onPress={yazdir} />}

      <Section title="Kasada nasıl işler?">
        <View style={{ borderTopWidth: 1, borderColor: c.line }}>
          {[
            'Müşteri kampanyada “Kampanyayı kullan”a basar ve bu QR’ı okutur.',
            'Kamera okumazsa altındaki 6 haneli kasa kodunu yazar.',
            'Doğrulamada “QR + kod” seçiliyse müşterinin ekranında tek kullanımlık bir kod çıkar; kodu sorup indirimi uygulayın.',
            'Başka işletmenin QR’ı ya da fotoğrafı okutulursa uygulama kabul etmez.',
          ].map((m, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1, borderColor: c.line }}>
              <Text variant="label" color="brandText" style={{ width: 16 }}>
                {i + 1}
              </Text>
              <Text variant="bodySm" style={{ flex: 1 }}>
                {m}
              </Text>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

/** A5 masa kartı (HTML). Yazı tipi bağlantı açıksa Plus Jakarta Sans, değilse sistem yazı tipi. */
function masaKarti(ad: string, ilce: string, icerik: string, kod: string) {
  const kacis = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
@page{size:A5;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:"Plus Jakarta Sans",-apple-system,Roboto,Arial,sans-serif;color:#141414}
.k{width:148mm;height:210mm;padding:16mm 14mm;display:flex;flex-direction:column;align-items:center;text-align:center}
.logo{font-weight:800;font-size:30px;letter-spacing:-1.4px;color:#e30a17}
.ad{font-weight:800;font-size:22px;margin-top:6mm;letter-spacing:-.4px}
.ilce{font-size:13px;color:#665d5c;margin-top:1mm}
.qr{width:86mm;height:86mm;margin-top:8mm}
.qr svg{width:100%;height:100%}
.cagri{font-weight:700;font-size:17px;margin-top:6mm}
.kes{margin-top:7mm;width:100%;border-top:1.5px dashed #998886;position:relative}
.kod{margin-top:5mm;font-size:12px;color:#665d5c}
.kod b{display:block;font-size:26px;font-weight:800;letter-spacing:4px;color:#141414;margin-top:1mm}
.alt{margin-top:auto;font-size:11px;color:#665d5c}
</style></head><body><div class="k">
<div class="logo">keskee</div>
<div class="ad">${kacis(ad)}</div>
<div class="ilce">${kacis(ilce)}${ilce ? ', ' : ''}Amasya</div>
<div class="qr">${qrSvgMetni(icerik)}</div>
<div class="cagri">Kampanyanı kullanmak için okut</div>
<div class="kes"></div>
<div class="kod">Okumazsa uygulamada “Kasa kodunu yaz”<b>${kacis(kod)}</b></div>
<div class="alt">keskee uygulamasında “Kampanyayı kullan”a bas, bu kodu okut.</div>
</div></body></html>`;
}
