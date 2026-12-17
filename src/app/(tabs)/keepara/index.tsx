import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Share, View } from 'react-native';

import { Button } from '@/components/button';
import { CoinKarti } from '@/components/ekosistem/coin';
import { KanitOzeti, KazanSatiri } from '@/components/ekosistem/keepara';
import { Cekilisler } from '@/components/ekosistem/cekilis-karti';
import { HaftalikGorevler, Rozetler, SeviyeKarti } from '@/components/ekosistem/oyun';
import { Icon } from '@/components/icon';
import { Screen, Section, SectionAction } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getBusiness } from '@/data';
import { bolgeKazanimi, coinYaz, formatYuzde, gunAnahtari, gunEkle } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { bolgeOf, davetKodu, useBenimCuzdanim, useCuzdan } from '@/ekosistem/cuzdan';
import { useKanitlar } from '@/ekosistem/kanitlar';
import { useMagaza } from '@/ekosistem/magaza';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/**
 * KeePara ekosistemi: bakiye, günlük giriş serisi, kazanma yolları (Google Haritalar yorumu,
 * Instagram hikayesi, kampanya, davet, çark), coin ile alınan ödüller ve hareketler.
 * Tüm miktarlar yönetici panelinden (bölgeye göre) gelir; coin parayla satılmaz, süresizdir.
 */
export default function KeeParaEkrani() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { userId, plus } = useBenimCuzdanim();
  const { kanitlar } = useKanitlar();
  const bolge = bolgeOf(user?.districtId);
  const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const coin = a.coin.ad;
  const benim = userId ? kanitlar.filter((x) => x.userId === userId) : [];

  return (
    <Screen>
      <CoinKarti />
      {!userId ? (
        <View style={{ gap: space[2] }}>
          <Text color="inkMuted">{coin} kazanmak ve harcamak için giriş yap. Kayıt olana +{k.kayit} hediye.</Text>
          <Button title="Giriş yap / kayıt ol" size="lg" onPress={() => router.push('/giris')} />
        </View>
      ) : (
        <>
          <GunlukGiris />
          <SeviyeKarti />
          <HaftalikGorevler />
        </>
      )}

      <Section title={`${coin} kazan`} overline="KAZANMA YOLLARI">
        <KazanSatiri
          ios="map.fill"
          md="map"
          baslik="Google Haritalar’da yorum yaz"
          aciklama={`Fotoğraf da eklersen +${k.haritaFoto} daha. Her işletmeden bir kez, haftada en fazla ${a.kazanim.haritaHaftalik}.`}
          miktar={`+${k.yorum}`}
          onPress={() => (userId ? router.push('/keepara/gonder?tur=harita' as Href) : router.push('/giris'))}
        />
        <KazanSatiri
          ios="camera.fill"
          md="photo_camera"
          baslik="Instagram hikayende paylaş"
          aciklama={`keskee’yi hikayende paylaş, ${a.keepara.instagramHesabi} hesabını etiketle. Haftada ${a.kazanim.instagramHaftalik} kez.`}
          miktar={`+${k.instagramHikaye}`}
          onPress={() => (userId ? router.push('/keepara/gonder?tur=instagram' as Href) : router.push('/giris'))}
        />
        <KazanSatiri
          ios="qrcode"
          md="qr_code_2"
          baslik="Kampanya kullan"
          aciklama={`Mekandaki QR kodu okut. Günde ${k.kampanyaGunluk} kez, aynı işyerinden ${k.kampanyaAyniIsyeriGunluk}.`}
          miktar={`+${k.kampanya}`}
          onPress={() => router.push('/kampanyalar' as Href)}
        />
        {userId ? <Davet userId={userId} /> : null}
        <KazanSatiri
          ios="gift.fill"
          md="redeem"
          baslik="Günlük çark"
          aciklama={`Her gün ${a.cark.ucretsizGunluk} ücretsiz çevirme${a.cark.plusGunluk > a.cark.ucretsizGunluk ? `, Plus üyelerine ${a.cark.plusGunluk}` : ''}.`}
          miktar="Ücretsiz"
          onPress={() => router.navigate('/cark' as Href)}
        />
        <Text variant="caption" color="inkMuted">
          {plus ? `Plus üyesisin: tüm kazanımlar ${formatYuzde(k.plusCarpan)} kat.` : `keskee Plus üyeleri tüm kazanımlarda ${formatYuzde(k.plusCarpan)} kat kazanır.`}
        </Text>
      </Section>

      <Magaza />

      <Cekilisler />

      {benim.length > 0 ? (
        <Section title="Gönderilerim" overline="ONAY DURUMU">
          <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
            {benim.slice(0, 10).map((x, i) => (
              <View key={x.id} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <KanitOzeti k={x} coinAdi={coin} />
              </View>
            ))}
          </View>
        </Section>
      ) : null}

      <Rozetler />

      {userId ? <Hareketler /> : null}

      <Text variant="caption" color="inkMuted">
        {coin} süresizdir; parayla satılmaz, başka hesaba aktarılmaz ve paraya çevrilmez. Yalnızca keskee içindeki ödüllerde kullanılır.
      </Text>
    </Screen>
  );
}

/** Günlük giriş ödülü ve 7 günlük seri göstergesi. */
function GunlukGiris() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { gunlukGirisAl } = useCuzdan();
  const { userId, cuzdan } = useBenimCuzdanim();
  const bolge = bolgeOf(user?.districtId);
  const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const bugun = gunAnahtari();
  const alindi = cuzdan.giris.son === bugun;
  // Seri dün bittiyse devam eder, daha eskiyse sıfırlanmış sayılır.
  const seri = alindi || cuzdan.giris.son === gunAnahtari(gunEkle(-1)) ? cuzdan.giris.seri : 0;
  const haftada = alindi ? ((seri - 1) % 7) + 1 : seri % 7;

  const al = () => {
    if (!userId) return;
    const r = gunlukGirisAl(userId, bolge);
    if ('hata' in r) return Alert.alert('Alınamadı', r.hata);
    haptics.success();
    if (r.bonus > 0) Alert.alert('7 gün tamam!', `+${r.miktar} günlük ödül ve +${r.bonus} seri ödülü eklendi.`);
  };

  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[3], backgroundColor: c.surfaceRaised }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <Icon ios="flame.fill" md="local_fire_department" size={20} color={seri > 0 ? c.gold : c.inkMuted} />
        <Text variant="title3" style={{ flex: 1 }}>
          {seri > 0 ? `${seri} gündür seridesin` : 'Günlük ödül'}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: space[1] }}>
        {Array.from({ length: 7 }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < haftada ? c.gold : c.surfaceSunken }} />
        ))}
      </View>
      <Text variant="caption" color="inkMuted">
        Her gün +{k.gunlukGiris}. 7 gün art arda gelirsen +{k.haftalikSeri} seri ödülü. Bir gün kaçırırsan seri baştan başlar.
      </Text>
      <Button title={alindi ? 'Bugünkü ödülünü aldın' : `Bugünkü ödülümü al (+${k.gunlukGiris})`} disabled={alindi} icon={{ ios: 'sparkles', md: 'auto_awesome' }} onPress={al} />
    </View>
  );
}

/** Davet kodu: paylaş ve arkadaşının kodunu gir. */
function Davet({ userId }: { userId: string }) {
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { davetKoduKullan } = useCuzdan();
  const { cuzdan } = useBenimCuzdanim();
  const bolge = bolgeOf(user?.districtId);
  const k = bolgeKazanimi(a, bolge.ilId, bolge.ilceId);
  const [acik, setAcik] = useState(false);
  const [kod, setKod] = useState('');
  const [hata, setHata] = useState<string | undefined>();
  const benimKod = davetKodu(userId);

  const paylas = () =>
    Share.share({
      message: `keskee ile kampanyaları keşfet, ${a.coin.ad} kazan. Kayıt olunca davet kodumu gir: ${benimKod}${a.keepara.paylasimLinki ? `\n${a.keepara.paylasimLinki}` : ''}`,
    }).catch(() => {});

  const kullan = () => {
    const r = davetKoduKullan(userId, kod, bolge);
    if ('hata' in r) return setHata(r.hata);
    haptics.success();
    setHata(undefined);
    setKod('');
    Alert.alert('Hoş geldin!', `+${r.miktar} ${a.coin.ad} eklendi. Arkadaşın da ödülünü aldı.`);
  };

  return (
    <KazanSatiri
      ios="person.2.fill"
      md="group"
      baslik="Arkadaşını davet et"
      aciklama={`Arkadaşın kodunla katılınca sana +${k.davetEden}, ona +${k.davetEdilen}. Ayda en fazla ${k.davetAylik} davet.`}
      miktar={`+${k.davetEden}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <Text variant="bodySm" color="inkMuted">
          Kodun:
        </Text>
        <Text variant="title3" selectable style={{ letterSpacing: 2, flex: 1 }}>
          {benimKod}
        </Text>
        <Button title="Paylaş" size="sm" icon={{ ios: 'square.and.arrow.up', md: 'share' }} onPress={paylas} />
      </View>
      {cuzdan.davetKoduKullanildi ? null : acik ? (
        <View style={{ gap: space[2] }}>
          <TextField label="Arkadaşının davet kodu" value={kod} onChangeText={setKod} autoCapitalize="characters" autoCorrect={false} error={hata} maxLength={6} />
          <Button title="Kodu kullan" variant="secondary" size="sm" disabled={kod.trim().length < 6} onPress={kullan} />
        </View>
      ) : (
        <Button title="Davet kodum var" variant="text" size="sm" onPress={() => setAcik(true)} />
      )}
    </KazanSatiri>
  );
}

/** Coin ile alınan işyeri ödülleri. */
function Magaza() {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { userId, cuzdan } = useBenimCuzdanim();
  const { urunler, al } = useMagaza();

  const satinAl = (u: (typeof urunler)[number]) => {
    if (!userId) return router.push('/giris');
    if (cuzdan.bakiye < u.bedel) return Alert.alert(`Yeterli ${a.coin.ad} yok`, `Bu ödül için ${u.bedel - cuzdan.bakiye} daha gerekiyor.`);
    Alert.alert(u.ad, `${coinYaz(a, u.bedel)} harcanacak. Kupon ${u.gecerlilikGun} gün geçerli olacak.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Al',
        onPress: () => {
          const r = al(userId, u);
          if ('hata' in r) return Alert.alert('Alınamadı', r.hata);
          haptics.success();
          Alert.alert('Ödülün hazır', 'Ödüllerim’de kodunu görebilirsin. Mekanda kasaya göstermen yeterli.', [
            { text: 'Kapat', style: 'cancel' },
            { text: 'Ödüllerime git', onPress: () => router.push('/oduller' as Href) },
          ]);
        },
      },
    ]);
  };

  return (
    <Section
      title={`${a.coin.ad} harca`}
      overline="ÖDÜL MAĞAZASI"
      action={userId ? <SectionAction label="Ödüllerim" onPress={() => router.push('/oduller' as Href)} /> : undefined}>
      {urunler.length === 0 ? (
        <Text color="inkMuted">Şu an mağazada ödül yok. Yakında yenileri eklenecek.</Text>
      ) : (
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
          {urunler.map((u, i) => {
            const b = getBusiness(u.businessId);
            const bitti = u.stok === 0;
            return (
              <View key={u.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: c.line, opacity: bitti ? 0.55 : 1 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="label">{u.ad}</Text>
                  <Text variant="caption" color="inkMuted">
                    {[b?.name, bitti ? 'Tükendi' : u.stok != null ? `Kalan ${u.stok}` : null].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <Button title={`${u.bedel.toLocaleString('tr-TR')}`} size="sm" variant={userId && cuzdan.bakiye >= u.bedel ? 'primary' : 'outline'} disabled={bitti} icon={{ ios: 'star.circle.fill', md: 'stars' }} onPress={() => satinAl(u)} />
              </View>
            );
          })}
        </View>
      )}
      {a.cark.coinleEkHak ? (
        <Text variant="caption" color="inkMuted">
          Çarkta haklarını bitirdiysen {coinYaz(a, a.cark.ekHakBedeli)} ile ek hak alabilirsin.
        </Text>
      ) : null}
    </Section>
  );
}

function Hareketler() {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { cuzdan } = useBenimCuzdanim();
  const [tumu, setTumu] = useState(false);
  const liste = tumu ? cuzdan.hareketler : cuzdan.hareketler.slice(0, 5);
  return (
    <Section title="Hareketler" overline={`${a.coin.ad.toLocaleUpperCase('tr')} GEÇMİŞİ`}>
      {cuzdan.hareketler.length === 0 ? (
        <Text color="inkMuted">Henüz hareket yok. Günlük ödülünü al ya da çarkı çevir.</Text>
      ) : (
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
          {liste.map((h, i) => (
            <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodySm">{h.aciklama}</Text>
                <Text variant="caption" color="inkMuted">
                  {formatDate(h.tarih.slice(0, 10))}
                </Text>
              </View>
              <Text variant="label" color={h.miktar >= 0 ? 'success' : 'danger'}>
                {h.miktar >= 0 ? '+' : ''}
                {h.miktar}
              </Text>
            </View>
          ))}
        </View>
      )}
      {cuzdan.hareketler.length > 5 ? <Button title={tumu ? 'Daha az göster' : 'Tümünü göster'} variant="text" size="sm" onPress={() => setTumu((x) => !x)} /> : null}
    </Section>
  );
}
