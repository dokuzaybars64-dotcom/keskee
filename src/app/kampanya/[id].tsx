import { LinearGradient } from 'expo-linear-gradient';
import { Link, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { campaignValue, GoldBadge, PlusIsareti } from '@/components/cards';
import { KampanyaKullan } from '@/components/ekosistem/kampanya-kullan';
import { Icon } from '@/components/icon';
import { PhotoBox } from '@/components/photo-box';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { anYazi, campaignsForStaticParams, formatDate, gecerlilikYazi, getCampaign, getCategory, getDistrict, gunlerYazi, isLive, type CampaignWithBusiness } from '@/data';
import { bolgeKazanimi, coinYaz } from '@/ekosistem/ayarlar';
import { useAyarlar, useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { bolgeOf } from '@/ekosistem/cuzdan';
import { useMekanGorseli } from '@/ekosistem/fotograflar';
import { shareCampaign } from '@/lib/venue-actions';
import { gradients, MAX_WIDTH, radius, space, useColors } from '@/theme';

/** Web çıktısında her yayındaki kampanya için ayrı sayfa üretilir. */
export function generateStaticParams() {
  return campaignsForStaticParams().map((id) => ({ id }));
}

export default function KampanyaSayfasi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const k = getCampaign(id);
  const acik = useBolgeAcik();
  const yakinda = !!k && !acik(k.business.districtId);
  if (!k || k.business.status !== 'onayli' || yakinda) {
    return (
      <>
        <Stack.Screen options={{ headerTransparent: false, title: '' }} />
        <Screen>
          <Text variant="title2">{yakinda ? 'Bu bölgede yakında' : 'Kampanya bulunamadı'}</Text>
          <Text color="inkMuted">{yakinda ? 'keskee bu ilçede şu an yayında değil.' : 'Kaldırılmış ya da bağlantı hatalı olabilir.'}</Text>
          <Button title="Ana sayfaya dön" onPress={() => router.replace('/' as Href)} />
        </Screen>
      </>
    );
  }
  return <Detay k={k} />;
}

/** Bitiş gününün sonuna kalan süre: "2 gün 6 saat", "5 saat 12 dakika". Dakikada bir yenilenir. */
function useKalan(endsAt: string) {
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setSimdi(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const [y, m, d] = endsAt.split('-').map(Number);
  const ms = new Date(y, m - 1, d, 23, 59, 59).getTime() - simdi;
  if (ms <= 0) return null;
  const gun = Math.floor(ms / 86_400_000);
  const saat = Math.floor((ms % 86_400_000) / 3_600_000);
  const dk = Math.floor((ms % 3_600_000) / 60_000);
  return { gun, metin: gun > 0 ? `${gun} gün ${saat} saat` : saat > 0 ? `${saat} saat ${dk} dakika` : `${dk} dakika` };
}

function Detay({ k }: { k: CampaignWithBusiness }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const { ayarlar } = useAyarlar();
  const b = k.business;
  const gorsel = useMekanGorseli(b);
  const district = getDistrict(b.districtId)?.name;
  const value = campaignValue(k);
  const kalan = useKalan(k.endsAt);
  const canli = isLive(k);
  const gecerlilik = gecerlilikYazi(k);
  const bolge = bolgeOf(b.districtId);
  const kazanim = bolgeKazanimi(ayarlar, bolge.ilId, bolge.ilceId).kampanya;
  const uye = !!b.ownerId;
  const width = Math.min(winW, MAX_WIDTH);

  return (
    <>
      <Stack.Screen options={{ title: '', headerTransparent: true, headerTintColor: '#ffffff', headerStyle: { backgroundColor: 'transparent' } }} />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        style={{ flex: 1, backgroundColor: c.surface }}
        contentContainerStyle={{ paddingBottom: insets.bottom + space[10], width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        <Link.AppleZoomTarget>
          <View style={{ height: Math.round(width * 0.62) }}>
            <PhotoBox tone={b.photoTones[0]} photo={gorsel} ratio={null} categoryId={b.categoryId} name={b.name} style={{ flex: 1 }} />
            <LinearGradient colors={gradients(c).scrimTop} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 80 }} pointerEvents="none" />
          </View>
        </Link.AppleZoomTarget>

        <View style={{ paddingHorizontal: space[4], paddingTop: space[5], gap: space[6] }}>
          {/* Değer ve başlık */}
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              {k.featured ? <GoldBadge label="Öne çıkan" /> : null}
              {!canli ? <Text variant="label" color="inkMuted">Süresi doldu</Text> : null}
              {gecerlilik ? (
                <Text variant="label" style={{ color: gecerlilik.simdi ? c.success : c.inkMuted }}>
                  {gecerlilik.metin}
                </Text>
              ) : null}
            </View>
            <PlusIsareti campaign={k} />
            {value ? (
              <Text variant="numeral" color="brandText" style={{ fontSize: 64, lineHeight: 64, letterSpacing: -3 }}>
                {value}
              </Text>
            ) : null}
            <Text variant="title1">{k.title}</Text>
            <Text variant="bodyLg" color="inkMuted">
              {k.description}
            </Text>
          </View>

          {/* İşletme satırı: işletme sayfasına gider */}
          <Link href={{ pathname: '/isletme/[slug]', params: { slug: b.slug } }} asChild>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel={`${b.name} sayfası`}
              haptic="light"
              style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.sm, overflow: 'hidden' }}>
                <PhotoBox tone={b.photoTones[0]} photo={gorsel} ratio={1} categoryId={b.categoryId} compact />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="title3" numberOfLines={1}>
                  {b.name}
                </Text>
                <Text variant="bodySm" color="inkMuted" numberOfLines={1}>
                  {getCategory(b.categoryId)?.name} · {district}
                </Text>
              </View>
              <Icon ios="chevron.right" md="chevron_right" size={16} color={c.inkMuted} />
            </PressableScale>
          </Link>

          {/* Kalan süre */}
          {kalan && canli ? (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space[3] }}>
              <Text variant="bodySm" color="inkMuted">
                Bitmesine
              </Text>
              <Text variant="title2" color={kalan.gun < 3 ? 'brandText' : 'ink'}>
                {kalan.metin}
              </Text>
            </View>
          ) : null}

          {/* Ayrıntılar */}
          <View style={{ borderTopWidth: 1, borderColor: c.line }}>
            {k.gunler || k.validDays ? <Satir label="Günler" value={k.gunler ? gunlerYazi(k.gunler) : k.validDays!} /> : null}
            {k.saat ? <Satir label="Saat" value={`${k.saat.bas} - ${k.saat.bit}`} /> : null}
            <Satir label="Tarih" value={`${formatDate(k.startsAt)} - ${formatDate(k.endsAt)}`} />
            {k.conditions ? <Satir label="Koşullar" value={k.conditions} /> : null}
            {k.plus === 'ozel' ? <Satir label="Kimler" value="Yalnızca keskee Plus üyeleri" /> : null}
            {k.plus === 'erken' && k.herkeseAcilis && new Date(k.herkeseAcilis) > new Date() ? (
              <Satir label="Kimler" value={`Plus üyeleri şimdi; herkese açılış ${anYazi(new Date(k.herkeseAcilis))}`} />
            ) : null}
            {uye && kazanim > 0 ? <Satir label={ayarlar.coin.ad} value={`Kullanınca +${coinYaz(ayarlar, kazanim)}`} vurgu /> : null}
          </View>

          <View style={{ gap: space[2] }}>
            {canli ? <KampanyaKullan business={b} campaign={k} buyuk /> : null}
            <Button title="Paylaş" variant="outline" icon={{ ios: 'square.and.arrow.up', md: 'share' }} onPress={() => shareCampaign(k)} />
          </View>
          {!uye ? (
            <Text variant="caption" color="inkMuted">
              Bu işletme henüz keskee üyesi değil; kampanyayı kasada söylemen yeterli.
            </Text>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

function Satir({ label, value, vurgu }: { label: string; value: string; vurgu?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1, borderColor: c.line }}>
      <Text variant="bodySm" color="inkMuted" style={{ width: 80 }}>
        {label}
      </Text>
      <Text color={vurgu ? 'goldText' : 'ink'} style={{ flex: 1, fontFamily: vurgu ? 'PlusJakartaSans_700Bold' : undefined }}>
        {value}
      </Text>
    </View>
  );
}
