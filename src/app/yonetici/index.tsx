import { Redirect, router, Stack } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { Kisayol } from '@/components/yonetici/ekosistem-menusu';
import { iller, toplamIlce } from '@/data/turkiye';
import { formatYuzde, sansToplami, tl } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useFotograflar } from '@/ekosistem/fotograflar';
import { useKanitlar } from '@/ekosistem/kanitlar';
import { useAuth } from '@/lib/auth';
import { useBasvurular } from '@/lib/basvurular';
import { useKampanyaTalepleri } from '@/lib/kampanya-talepleri';
import { space } from '@/theme';

/**
 * Yönetici ana sayfası. Tek uzun sayfa yerine iki grup kısayol: onay bekleyen işler (sayaçlı) ve
 * yönetim bölümleri. Her bölüm kendi sayfasında açılır.
 */
export default function YoneticiAnaSayfa() {
  const { user, signOut } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { basvurular } = useBasvurular();
  const { talepler } = useKampanyaTalepleri();
  const { kanitlar } = useKanitlar();
  const { fotolar } = useFotograflar();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const bekleyenBasvuru = basvurular.filter((b) => b.status === 'beklemede').length;
  const bekleyenKampanya = talepler.filter((t) => t.status === 'onay-bekliyor').length;
  const bekleyenKanit = kanitlar.filter((k) => k.durum === 'bekliyor').length;
  const ozelBolge = Object.values(a.bolgeler).filter((b) => Object.keys(b.kazanim).length > 0).length;
  const bekleyenFoto = fotolar.filter((f) => f.durum === 'bekliyor').length;
  const toplamBekleyen = bekleyenBasvuru + bekleyenKampanya + bekleyenKanit + bekleyenFoto;

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              title="Çıkış"
              variant="text"
              size="sm"
              onPress={() => {
                signOut();
                router.replace('/giris');
              }}
            />
          ),
        }}
      />
      <Text color="inkMuted">{toplamBekleyen > 0 ? `${toplamBekleyen} iş onayını bekliyor.` : 'Onay bekleyen iş yok.'}</Text>

      <Section title="Onay bekleyenler">
        <View style={{ gap: space[2] }}>
          <Kisayol ios="person.badge.plus" md="person_add" baslik="Üye iş yeri başvuruları" alt="Vergi levhası kontrolü, onay ve red" href="/yonetici/basvurular" sayi={bekleyenBasvuru} />
          <Kisayol ios="megaphone" md="campaign" baslik="Kampanya onayları" alt="İş yerlerinin yayına göndermek istediği kampanyalar" href="/yonetici/kampanyalar" sayi={bekleyenKampanya} />
          <Kisayol ios="photo.stack" md="photo_library" baslik="Mekan fotoğrafları" alt={a.fotograf.demoGorseller ? 'İşletmelerin yüklediği fotoğraflar · demo görseller açık' : 'İşletmelerin yüklediği fotoğraflar'} href="/yonetici/fotograflar" sayi={bekleyenFoto} />
          <Kisayol ios="photo.on.rectangle" md="photo_library" baslik={`${a.coin.ad} gönderileri`} alt="Google Haritalar yorumu ve Instagram hikayesi ekran görüntüleri" href="/yonetici/keepara-onaylari" sayi={bekleyenKanit} />
        </View>
      </Section>

      <Section title="Yönetim">
        <View style={{ gap: space[2] }}>
          <Kisayol ios="map" md="map" baslik="Bölgeler" alt={`${iller.length} il · ${toplamIlce} ilçe${ozelBolge ? ` · ${ozelBolge} bölgede özel miktar` : ''}`} href="/yonetici/bolgeler" />
          <Kisayol ios="star.circle" md="stars" baslik={a.coin.ad} alt="Coin adı, kazanma miktarları, sınırlar, paylaşım" href="/yonetici/keepara" />
          <Kisayol ios="bag" md="shopping_bag" baslik={`${a.coin.ad} mağazası`} alt={`${a.magaza.filter((m) => m.aktif).length} aktif ödül`} href="/yonetici/magaza" />
          <Kisayol ios="flag.checkered" md="flag" baslik="Seviye ve görevler" alt={a.oyun.acik ? `${a.oyun.seviyeler.length} seviye · ${a.oyun.gorevler.filter((g) => g.aktif).length} haftalık görev` : 'Kapalı'} href="/yonetici/oyun" />
          <Kisayol ios="ticket" md="confirmation_number" baslik="Çekilişler" alt={a.cekilis.acik ? `Açık · ${a.cekilis.liste.filter((x) => x.durum === 'yayinda').length} yayında` : 'Kapalı · MPİ izni gerekir'} href="/yonetici/cekilis" />
          <Kisayol ios="gift" md="redeem" baslik="Çark ödülleri" alt={`${a.cark.oduller.filter((o) => o.aktif).length} aktif ödül · şans toplamı %${formatYuzde(sansToplami(a.cark.oduller))}`} href="/yonetici/cark" />
          <Kisayol ios="storefront" md="storefront" baslik="İşletme ayarları" alt="Paket, mavi tik, kurucu üye, ödül bedeli, doğrulama" href="/yonetici/isletmeler" />
          <Kisayol ios="slider.horizontal.3" md="tune" baslik="Genel ayarlar" alt={`Plus ${tl(a.fiyat.plusAylik)} · Pro ${tl(a.fiyat.proAylik)} · çark hakları · kurucu üye`} href="/yonetici/ayarlar" />
        </View>
      </Section>
    </Screen>
  );
}
