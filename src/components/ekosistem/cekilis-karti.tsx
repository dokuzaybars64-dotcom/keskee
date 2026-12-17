import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { DashedLine, Notch } from '@/components/cards';
import { Section } from '@/components/screen';
import { Text } from '@/components/text';
import { formatDate } from '@/data';
import { biletSatisiAcik, cekilisGorunur, coinYaz, type Cekilis } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { adGizle, useCekilis } from '@/ekosistem/cekilis';
import { useBenimCuzdanim } from '@/ekosistem/cuzdan';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** KeePara sekmesinde müşteriye görünen çekilişler (genel anahtar açık ve MPİ izni girilmişse). */
export function Cekilisler() {
  const { ayarlar: a } = useAyarlar();
  const liste = a.cekilis.liste.filter((c) => cekilisGorunur(a, c));
  if (liste.length === 0) return null;
  return (
    <Section title="Çekiliş" note={`${a.coin.ad} ile bilet al`}>
      {liste.map((c) => (
        <CekilisKarti key={c.id} c={c} />
      ))}
    </Section>
  );
}

/**
 * Çekiliş bileti: solda çekiliş günü, kesik çizgi, sağda ad, ödül ve katılım. Altında bilet alma
 * ve yasal bilgi (MPİ izin sayısı, 18 yaş). `onizleme`de (yönetici) düğmeler çalışmaz.
 */
export function CekilisKarti({ c: k, onizleme }: { c: Cekilis; onizleme?: boolean }) {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar: a } = useAyarlar();
  const { userId, cuzdan } = useBenimCuzdanim();
  const { biletim, toplam, onayladi, onayla, biletAl, kayit } = useCekilis();
  const [y, m, d] = k.cekilisTarihi.split('-').map(Number);
  const benim = biletim(k.id, userId);
  const t = toplam(k.id);
  const acik = biletSatisiAcik(k);
  const sonuc = kayit.sonuclar[k.id];
  const kazandim = !!userId && !!sonuc?.kazananlar.some((x) => x.userId === userId);

  const kosullar = (sonra?: () => void) =>
    Alert.alert(
      'Katılım koşulları',
      `${k.kosullar}\n\nMilli Piyango İdaresi’nin ${k.izinTarihi ? formatDate(k.izinTarihi) : '…'} tarihli ve ${k.izinNo || '…'} sayılı izniyle düzenlenir.`,
      sonra
        ? [
            { text: 'Vazgeç', style: 'cancel' },
            { text: '18 yaşından büyüğüm, kabul ediyorum', onPress: sonra },
          ]
        : [{ text: 'Kapat' }],
    );

  const al = () => {
    if (onizleme) return;
    if (!userId || !user) return router.push('/giris');
    const satinAl = () => {
      if (cuzdan.bakiye < k.biletBedeli) return Alert.alert(`Yeterli ${a.coin.ad} yok`, `Bir bilet için ${k.biletBedeli - cuzdan.bakiye} daha gerekiyor.`);
      Alert.alert('Bilet al', `${coinYaz(a, k.biletBedeli)} harcanacak. Bilet iade edilmez; çekiliş iptal olursa ${a.coin.ad} geri yüklenir.`, [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Al',
          onPress: () => {
            const r = biletAl(k, userId, user.name);
            if ('hata' in r) return Alert.alert('Alınamadı', r.hata);
            haptics.success();
          },
        },
      ]);
    };
    if (onayladi(userId)) satinAl();
    else
      kosullar(() => {
        onayla(userId);
        satinAl();
      });
  };

  const SOL = 84;
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', borderRadius: radius.md, backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: c.gold, minHeight: 108 }}>
        <View style={{ width: SOL, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="numeral" color="brandText">
            {d}
          </Text>
          <Text variant="caption" color="inkMuted">
            {AYLAR[(m ?? 1) - 1]} {y}
          </Text>
        </View>
        <DashedLine color={c.gold} />
        <View style={{ flex: 1, padding: space[3], paddingLeft: space[4], gap: 3, justifyContent: 'center' }}>
          <Text variant="title3">{k.ad}</Text>
          <Text variant="bodySm">{k.odul}</Text>
          <Text variant="caption" color="inkMuted">
            {[`${t.kisi} katılımcı`, benim ? `biletin ${benim}` : null, k.kazananSayisi > 1 ? `${k.kazananSayisi} kazanan` : null].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Notch edge="top" x={SOL} color={c.surface} border={c.gold} />
        <Notch edge="bottom" x={SOL} color={c.surface} border={c.gold} />
      </View>

      {sonuc ? (
        <View style={{ gap: space[1] }}>
          {kazandim ? (
            <View style={{ backgroundColor: c.goldSoft, borderRadius: radius.md, padding: space[3] }}>
              <Text variant="label" color="goldText">
                Kazandın! keskee ödülün için seninle iletişime geçecek.
              </Text>
            </View>
          ) : null}
          <Text variant="bodySm" color="inkMuted">
            Kazananlar: {sonuc.kazananlar.map((x) => adGizle(x.ad)).join(', ')}
          </Text>
        </View>
      ) : acik ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <Button
            title={`Bilet al · ${k.biletBedeli.toLocaleString('tr-TR')}`}
            variant="premium"
            icon={{ ios: 'ticket.fill', md: 'confirmation_number' }}
            disabled={onizleme || benim >= k.kisiBasiEnFazla}
            onPress={al}
          />
          <Text variant="caption" color="inkMuted" style={{ flex: 1 }}>
            {benim >= k.kisiBasiEnFazla ? 'Bilet sınırına ulaştın.' : `Satış ${formatDate(k.satisBitis)} akşamı biter. Kişi başı en fazla ${k.kisiBasiEnFazla} bilet.`}
          </Text>
        </View>
      ) : (
        <Text variant="bodySm" color="inkMuted">
          Bilet satışı bitti. Kazananlar {formatDate(k.cekilisTarihi)} günü açıklanacak.
        </Text>
      )}

      <Text variant="caption" color="inkMuted">
        Milli Piyango İdaresi’nin {k.izinTarihi ? formatDate(k.izinTarihi) : '…'} tarihli ve {k.izinNo || '…'} sayılı izniyle düzenlenir. 18 yaşından büyükler katılabilir.{' '}
        <Text variant="caption" color="brandText" onPress={() => kosullar()} style={{ textDecorationLine: 'underline' }}>
          Katılım koşulları
        </Text>
      </Text>
    </View>
  );
}
