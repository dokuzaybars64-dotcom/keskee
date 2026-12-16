import { LinearGradient } from 'expo-linear-gradient';
import { Link, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Button } from '@/components/button';
import { Coupon, EndsBadge, GoldBadge } from '@/components/cards';
import { KampanyaKullan } from '@/components/ekosistem/kampanya-kullan';
import { MaviTik } from '@/components/ekosistem/mavi-tik';
import { GlassButton } from '@/components/glass-button';
import { HeartBurst } from '@/components/heart-burst';
import { Icon } from '@/components/icon';
import { PhotoBox } from '@/components/photo-box';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { businessesForStaticParams, campaignsOfBusiness, formatDate, getBusiness, getCategory, getDistrict } from '@/data';
import { useIsletmeRozeti } from '@/ekosistem/rozet';
import { useFavorite } from '@/lib/use-favorite';
import { openMap, shareVenue } from '@/lib/venue-actions';
import { fonts, gradients, MAX_WIDTH, radius, space, useColors } from '@/theme';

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
  const live = campaignsOfBusiness(b.id);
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
                <PhotoBox tone={b.photoTones[0]} photo={b.photo} ratio={null} label="KAPAK FOTOĞRAFI" style={{ flex: 1 }} />
              </View>
            </Link.AppleZoomTarget>
            <LinearGradient colors={gradients(c).scrimTop} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: headerH + 40 }} pointerEvents="none" />
            <LinearGradient colors={gradients(c).scrim} locations={[0.45, 0.7, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} pointerEvents="none" />
          </Animated.View>

          {/* Kapak üstü: rozetler, ad ve yüzen cam düğmeler */}
          <View style={{ position: 'absolute', left: space[4], right: space[4], bottom: space[5], flexDirection: 'row', alignItems: 'flex-end', gap: space[3] }}>
            <View style={{ flex: 1, gap: space[2] }}>
              <View style={{ flexDirection: 'row', gap: space[2] }}>
                {rozet.premium ? <GoldBadge label="Premium" /> : null}
                <View style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: radius.pill, paddingHorizontal: space[2], paddingVertical: 3 }}>
                  <Text variant="caption" style={{ color: '#ffffff', fontSize: 11, lineHeight: 14 }}>
                    {getCategory(b.categoryId)?.name}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space[2] }}>
                <Text variant="display" numberOfLines={2} style={{ color: '#ffffff', flexShrink: 1 }}>
                  {b.name}
                </Text>
                {rozet.maviTik.var ? (
                  <View style={{ marginBottom: 6 }}>
                    <MaviTik size={24} />
                  </View>
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon ios="mappin.and.ellipse" md="location_on" size={14} color="rgba(255,255,255,0.85)" />
                <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  {district}, Amasya
                </Text>
              </View>
            </View>
            <View style={{ gap: space[2] }}>
              <GlassButton label={fav.isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'} onPress={fav.toggle}>
                <HeartBurst active={fav.isFav} />
              </GlassButton>
              <GlassButton label="Haritada aç" onPress={() => openMap(b)}>
                <Icon ios="map" md="map" size={20} color="#ffffff" />
              </GlassButton>
              <GlassButton label="Paylaş" onPress={() => shareVenue(b)}>
                <Icon ios="square.and.arrow.up" md="share" size={19} color="#ffffff" />
              </GlassButton>
            </View>
          </View>
        </View>

        <View style={{ backgroundColor: c.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, marginTop: -space[4], paddingTop: space[6], paddingHorizontal: space[4], gap: space[6], zIndex: 1 }}>
          <Text color="inkMuted" variant="bodyLg">
            {b.description}
          </Text>

          {b.photo ? null : (
            <ScrollView horizontal contentContainerStyle={{ gap: space[2] }} showsHorizontalScrollIndicator={false}>
              {b.photoTones.map((t, i) => (
                <View key={i} style={{ width: 88, borderRadius: radius.md, overflow: 'hidden' }}>
                  <PhotoBox tone={t} ratio={1} />
                </View>
              ))}
            </ScrollView>
          )}

          <Section overline="FIRSATLAR" title={`Kampanyalar (${live.length})`}>
            {live.length === 0 ? <Text color="inkMuted">Şu an yayında kampanya yok.</Text> : null}
            {live.map((k) => (
              <Coupon key={k.id} campaign={k} featured={k.featured}>
                <View style={{ flexDirection: 'row', gap: space[1], flexWrap: 'wrap' }}>
                  {k.featured ? <GoldBadge label="Öne çıkan" /> : null}
                  <EndsBadge campaign={k} />
                </View>
                <Text variant="title3">{k.title}</Text>
                <Text variant="bodySm">{k.description}</Text>
                {k.validDays ? (
                  <Text variant="caption" color="inkMuted">
                    Geçerli günler: {k.validDays}
                  </Text>
                ) : null}
                {k.conditions ? (
                  <Text variant="caption" color="inkMuted">
                    Koşul: {k.conditions}
                  </Text>
                ) : null}
                <Text variant="caption" color="inkMuted">
                  {formatDate(k.startsAt)} - {formatDate(k.endsAt)}
                </Text>
                <KampanyaKullan business={b} campaign={k} />
              </Coupon>
            ))}
          </Section>

          <Section title="Bilgiler">
            <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, padding: space[4], gap: space[4] }}>
              <Info icon={{ ios: 'mappin.and.ellipse', md: 'location_on' }} label="Adres" value={b.address ? `${b.address}, ${district}` : `${district}, Amasya`} onPress={() => openMap(b)} />
              {b.phone ? <Info icon={{ ios: 'phone', md: 'call' }} label="Telefon" value={b.phone} onPress={() => Linking.openURL(`tel:${b.phone.replace(/\s/g, '')}`)} /> : null}
              {b.hours ? <Info icon={{ ios: 'clock', md: 'schedule' }} label="Çalışma saatleri" value={b.hours} /> : null}
            </View>
          </Section>

          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <Button
              title={fav.isFav ? 'Favorilerde' : 'Favorilere ekle'}
              icon={{ ios: fav.isFav ? 'heart.fill' : 'heart', md: 'favorite' }}
              variant={fav.isFav ? 'secondary' : 'primary'}
              onPress={fav.toggle}
              style={{ flex: 1 }}
            />
            <Button title="Haritada aç" icon={{ ios: 'map', md: 'map' }} variant="outline" onPress={() => openMap(b)} style={{ flex: 1 }} />
          </View>
          {Platform.OS === 'web' ? null : <View style={{ height: space[2] }} />}
        </View>
      </Animated.ScrollView>
    </>
  );
}

function Info({ icon, label, value, onPress }: { icon: { ios: 'mappin.and.ellipse' | 'phone' | 'clock'; md: 'location_on' | 'call' | 'schedule' }; label: string; value: string; onPress?: () => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.brandWash, alignItems: 'center', justifyContent: 'center' }}>
        <Icon ios={icon.ios} md={icon.md} size={16} color={c.brandText} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="caption" color="inkMuted">
          {label}
        </Text>
        <Text onPress={onPress} color={onPress ? 'brandText' : 'ink'}>
          {value}
        </Text>
      </View>
    </View>
  );
}
