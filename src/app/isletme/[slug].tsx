import { LinearGradient } from 'expo-linear-gradient';
import { Link, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, useWindowDimensions, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Button } from '@/components/button';
import { Coupon, EndsBadge, GoldBadge, PlusIsareti } from '@/components/cards';
import { MaviTik } from '@/components/ekosistem/mavi-tik';
import { PressableScale } from '@/components/pressable-scale';
import { HeartBurst } from '@/components/heart-burst';
import { Icon } from '@/components/icon';
import { PhotoBox } from '@/components/photo-box';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { businessesForStaticParams, campaignsOfBusiness, getBusiness, getCategory, getDistrict } from '@/data';
import { useBolgeAcik } from '@/ekosistem/ayarlar-context';
import { useMekanGalerisi, useMekanGorseli } from '@/ekosistem/fotograflar';
import { useIsletmeRozeti } from '@/ekosistem/rozet';
import { MekanGalerisi } from '@/components/mekan-galerisi';
import { useFavorite } from '@/lib/use-favorite';
import { openMap, shareVenue } from '@/lib/venue-actions';
import { fonts, gradients, MAX_WIDTH, space, useColors } from '@/theme';

/** Web çıktısında her işletme için ayrı sayfa üretilir. */
export function generateStaticParams() {
  return businessesForStaticParams().map((slug) => ({ slug }));
}

export default function BusinessDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const b = getBusiness(slug);

  if (!b || b.status !== 'onayli') {
    return (
      <>
        <Stack.Screen options={{ headerTransparent: false, title: '' }} />
        <Screen>
          <Text variant="title2">İşletme bulunamadı</Text>
          <Button title="Ana sayfaya dön" onPress={() => router.replace('/' as Href)} />
        </Screen>
      </>
    );
  }
  return <Detail slug={b.slug} />;
}

function Detail({ slug }: { slug: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const b = getBusiness(slug)!;
  const fav = useFavorite(b.id);
  const rozet = useIsletmeRozeti(b);
  const gorsel = useMekanGorseli(b);
  const galeri = useMekanGalerisi(b);
  const acik = useBolgeAcik();
  const live = acik(b.districtId) ? campaignsOfBusiness(b.id) : [];
  const district = getDistrict(b.districtId)?.name;

  const width = Math.min(winW, MAX_WIDTH);
  const coverH = Math.round(width * 0.82);
  const headerH = insets.top + 44;

  // Kaydırma: kapak parallax / esneme, başlık zemini ve adı belirir.
  const y = useSharedValue(0);
  const [solid, setSolid] = useState(false);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      y.set(e.contentOffset.y);
    },
  });
  useAnimatedReaction(
    () => y.get() > coverH - headerH - 24,
    (now, prev) => {
      if (now !== prev) scheduleOnRN(setSolid, now);
    },
  );

  const coverStyle = useAnimatedStyle(() => {
    const v = y.get();
    return {
      transform: [
        { translateY: v < 0 ? v / 2 : v * 0.45 },
        { scale: interpolate(v, [-coverH, 0], [2, 1], Extrapolation.CLAMP) },
      ],
    };
  });
  const headerBg = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [coverH - headerH - 60, coverH - headerH], [0, 1], Extrapolation.CLAMP),
  }));
  const headerTitle = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [coverH - headerH - 10, coverH - headerH + 20], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(y.get(), [coverH - headerH - 10, coverH - headerH + 20], [8, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <>
      <Stack.Screen
        options={{
          title: b.name,
          headerTransparent: true,
          headerShadowVisible: false,
          headerTintColor: solid ? c.brandText : '#ffffff',
          headerStyle: { backgroundColor: 'transparent' },
          headerBackground: () => <Animated.View style={[{ flex: 1, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.line }, headerBg]} />,
          headerTitle: () => (
            <Animated.Text numberOfLines={1} style={[{ fontFamily: fonts['700'], fontSize: 17, color: c.ink, maxWidth: width - 140 }, headerTitle]}>
              {b.name}
            </Animated.Text>
          ),
        }}
      />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        style={{ flex: 1, backgroundColor: c.surface }}
        contentContainerStyle={{ paddingBottom: insets.bottom + space[10], width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        {/* Kapak: aşağı çekince büyür, yukarı kayarken yavaş kayar (parallax) */}
        <View style={{ height: coverH, overflow: 'visible', zIndex: 0 }}>
          <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: coverH }, coverStyle]}>
            <Link.AppleZoomTarget>
              <View style={{ flex: 1 }}>
                <PhotoBox tone={b.photoTones[0]} photo={gorsel} ratio={null} categoryId={b.categoryId} name={b.name} style={{ flex: 1 }} />
              </View>
            </Link.AppleZoomTarget>
            <LinearGradient colors={gradients(c).scrimTop} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: headerH + 40 }} pointerEvents="none" />
          </Animated.View>

        </View>

        <View style={{ backgroundColor: c.surface, paddingTop: space[5], paddingHorizontal: space[4], gap: space[6], zIndex: 1 }}>
          {/* Künye: kategori ve yer, ad, kısa tanım */}
          <View style={{ gap: space[2] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              {rozet.premium ? <GoldBadge label="Premium" /> : null}
              <Text variant="bodySm" color="inkMuted">
                {getCategory(b.categoryId)?.name} · {district}, Amasya
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Text variant="display" style={{ flexShrink: 1 }}>
                {b.name}
              </Text>
              {rozet.maviTik.var ? <MaviTik size={22} /> : null}
            </View>
            <Text color="inkMuted" variant="bodyLg">
              {b.description}
            </Text>
          </View>

          {/* Eylemler: üç eşit hücre, ince çizgilerle ayrılmış */}
          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line }}>
            <Eylem label={fav.isFav ? 'Kaydedildi' : 'Kaydet'} onPress={fav.toggle} accessibilityLabel={fav.isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}>
              <HeartBurst active={fav.isFav} size={20} color={c.ink} />
            </Eylem>
            <View style={{ width: 1, backgroundColor: c.line, marginVertical: space[3] }} />
            <Eylem label="Yol tarifi" onPress={() => openMap(b)}>
              <Icon ios="map" md="map" size={20} color={c.ink} />
            </Eylem>
            <View style={{ width: 1, backgroundColor: c.line, marginVertical: space[3] }} />
            <Eylem label="Paylaş" onPress={() => shareVenue(b)}>
              <Icon ios="square.and.arrow.up" md="share" size={19} color={c.ink} />
            </Eylem>
          </View>

          {galeri.length > 1 ? <MekanGalerisi fotolar={galeri} ad={b.name} /> : null}

          <Section title="Kampanyalar" note={live.length ? `${live.length} yayında` : undefined}>
            {live.length === 0 ? <Text color="inkMuted">Şu an yayında kampanya yok.</Text> : null}
            {live.map((k) => (
              <Link key={k.id} href={{ pathname: '/kampanya/[id]', params: { id: k.id } }} asChild>
                <PressableScale accessibilityRole="link" accessibilityLabel={`${k.title}, ayrıntılar ve kullan`}>
                  <Coupon campaign={k} featured={k.featured}>
                    {k.featured ? <GoldBadge label="Öne çıkan" /> : null}
                    <PlusIsareti campaign={k} />
                    <Text variant="title3">{k.title}</Text>
                    <Text variant="bodySm" color="inkMuted" numberOfLines={2}>
                      {k.description}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2], marginTop: 2 }}>
                      <EndsBadge campaign={k} />
                      <Text variant="label" color="brandText" style={{ marginLeft: 'auto' }}>
                        Ayrıntılar ›
                      </Text>
                    </View>
                  </Coupon>
                </PressableScale>
              </Link>
            ))}
          </Section>

          <Section title="Bilgiler">
            <View style={{ borderTopWidth: 1, borderColor: c.line }}>
              <Info label="Adres" value={b.address ? `${b.address}, ${district}` : `${district}, Amasya`} onPress={() => openMap(b)} />
              {b.phone ? <Info label="Telefon" value={b.phone} onPress={() => Linking.openURL(`tel:${b.phone.replace(/\s/g, '')}`)} /> : null}
              {b.hours ? <Info label="Saatler" value={b.hours} /> : null}
            </View>
          </Section>

          {Platform.OS === 'web' ? null : <View style={{ height: space[2] }} />}
        </View>
      </Animated.ScrollView>
    </>
  );
}

function Info({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderBottomWidth: 1, borderColor: c.line }}>
      <Text variant="bodySm" color="inkMuted" style={{ width: 72 }}>
        {label}
      </Text>
      <Text onPress={onPress} color={onPress ? 'brandText' : 'ink'} style={{ flex: 1 }}>
        {value}
      </Text>
    </View>
  );
}

/** Eylem hücresi: simge ve altında kısa yazı. */
function Eylem({ label, onPress, accessibilityLabel, children }: { label: string; onPress: () => void; accessibilityLabel?: string; children: React.ReactNode }) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} haptic="light" onPress={onPress} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: space[3] }}>
      {children}
      <Text variant="caption">{label}</Text>
    </PressableScale>
  );
}
