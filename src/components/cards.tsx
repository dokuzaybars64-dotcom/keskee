import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { daysLeft, getCategory, getDistrict, type Business, type Campaign, type CampaignWithBusiness } from '@/data';
import { useIsletmeRozeti } from '@/ekosistem/rozet';
import { useFavorite } from '@/lib/use-favorite';
import { openMap, shareVenue } from '@/lib/venue-actions';
import { gradients, radius, shadow, space, useColors, useIsDark } from '@/theme';
import { Badge } from './badge';
import { MaviTik } from './ekosistem/mavi-tik';
import { Icon } from './icon';
import { PhotoBox } from './photo-box';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

export function EndsBadge({ campaign }: { campaign: Campaign }) {
  const d = daysLeft(campaign);
  if (d <= 0) return <Badge label="Son gün" tone="danger" />;
  if (d <= 3) return <Badge label={`Son ${d} gün`} tone="warning" />;
  return null;
}

/** Altın vurgulu küçük rozet (Premium, Öne çıkan): yıldız simgesi + metin. */
export function GoldBadge({ label }: { label: string }) {
  const c = useColors();
  return (
    <View style={[{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.gold, borderRadius: radius.pill, paddingHorizontal: space[2], paddingVertical: 3 }, shadow.card]}>
      <Icon ios="star.fill" md="star" size={11} color={c.onGold} />
      <Text variant="caption" style={{ color: c.onGold, fontSize: 11, lineHeight: 14 }}>
        {label}
      </Text>
    </View>
  );
}

/** Kampanya türüne göre kısa değer: %20, 150 ₺, 1+1. */
export function campaignValue(k: Campaign) {
  if (k.type === 'yuzde' && k.value) return `%${k.value}`;
  if (k.type === 'sabit-fiyat' && k.value) return `${k.value} ₺`;
  if (k.type === 'bir-alana-bir') return '1+1';
  return null;
}

/** Ana sayfadaki kafe ve restoran kartı: fotoğraf tüm kartı kaplar (4:5), bilgiler koyu örtünün üstünde. */
export function VenueCard({ business, liveCount, width }: { business: Business; liveCount: number; width?: number }) {
  const c = useColors();
  const dark = useIsDark();
  const fav = useFavorite(business.id);
  // Premium rozeti pakete, mavi tik paket + vergi levhası + yönetici kararına bağlı (ekosistem ayarları).
  const rozet = useIsletmeRozeti(business);
  const href = { pathname: '/isletme/[slug]', params: { slug: business.slug } } as const;
  const category = getCategory(business.categoryId)?.name;

  const card = (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`${business.name}, ${getDistrict(business.districtId)?.name}`}
      // Link asChild (Slot) dizi stil kabul etmez: düzleştir.
      style={StyleSheet.flatten([
        { width, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: c.surfaceSunken, borderWidth: dark ? 1 : 0, borderColor: c.line } satisfies ViewStyle,
        shadow.card,
      ])}>
      <PhotoBox tone={business.photoTones[0]} photo={business.photo} ratio={4 / 5} label={category} />
      <LinearGradient colors={gradients(c).scrim} locations={[0.35, 0.6, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} pointerEvents="none" />
      {rozet.premium ? (
        <View style={{ position: 'absolute', top: space[2], left: space[2] }}>
          <GoldBadge label="Premium" />
        </View>
      ) : null}
      <View style={{ position: 'absolute', left: space[3], right: space[3], bottom: space[3], gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
          <Text variant="title3" numberOfLines={2} style={{ color: '#ffffff', flexShrink: 1 }}>
            {business.name}
          </Text>
          {rozet.maviTik.var ? (
            <View style={{ marginBottom: 2 }}>
              <MaviTik size={16} />
            </View>
          ) : null}
        </View>
        <Text variant="caption" numberOfLines={1} style={{ color: 'rgba(255,255,255,0.82)' }}>
          {getDistrict(business.districtId)?.name} · {category}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: space[1] }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: liveCount > 0 ? c.gold : 'rgba(255,255,255,0.5)' }} />
          <Text variant="label" style={{ color: liveCount > 0 ? '#ffffff' : 'rgba(255,255,255,0.7)', fontSize: 12 }}>
            {liveCount > 0 ? `${liveCount} kampanya` : 'Şu an kampanya yok'}
          </Text>
        </View>
      </View>
    </PressableScale>
  );

  // iOS: uzun basınca sayfa önizlemesi ve menü. Diğer platformlarda normal bağlantı.
  if (Platform.OS === 'ios') {
    return (
      <Link href={href} asChild>
        <Link.Trigger>{card}</Link.Trigger>
        <Link.Preview />
        <Link.Menu>
          <Link.MenuAction
            title={fav.isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            icon={fav.isFav ? 'heart.slash' : 'heart'}
            destructive={fav.isFav}
            onPress={fav.toggle}
          />
          <Link.MenuAction title="Haritada aç" icon="map" onPress={() => openMap(business)} />
          <Link.MenuAction title="Paylaş" icon="square.and.arrow.up" onPress={() => shareVenue(business)} />
        </Link.Menu>
      </Link>
    );
  }
  return (
    <Link href={href} asChild>
      {card}
    </Link>
  );
}

/** Kupon kenarındaki yarım daire çentik (zemin renginde daire, kart kenarı kırpar). */
function Notch({ edge, x, color, border }: { edge: 'top' | 'bottom'; x: number; color: string; border: string }) {
  const d = 18;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: x - d / 2, [edge]: -d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: color, borderWidth: 1, borderColor: border }}
    />
  );
}

/** Kesik çizgi (dikey). */
function DashedLine({ color }: { color: string }) {
  return (
    <View pointerEvents="none" style={{ width: 1, alignSelf: 'stretch', marginVertical: space[3], justifyContent: 'space-between', overflow: 'hidden' }}>
      {Array.from({ length: 14 }, (_, i) => (
        <View key={i} style={{ width: 1, height: 4, backgroundColor: color }} />
      ))}
    </View>
  );
}

const PHOTO_W = 104;

/** Kupon görünümlü kampanya kutusu (kart ve detay sayfası ortak). `photo` verilirse solda foto kısmı olur. */
export function Coupon({
  campaign,
  featured,
  business,
  children,
  notchColor,
}: {
  campaign: Campaign;
  featured?: boolean;
  business?: Business;
  children: React.ReactNode;
  /** Çentik rengi: kartın durduğu zeminin rengi. */
  notchColor?: string;
}) {
  const c = useColors();
  const dark = useIsDark();
  const value = campaignValue(campaign);
  const bg = featured ? c.goldSoft : c.surfaceRaised;
  const edge = featured ? c.gold : dark ? c.line : c.line;
  const leftW = business ? PHOTO_W : 84;
  return (
    <View style={[{ flexDirection: 'row', borderRadius: radius.lg, backgroundColor: bg, borderWidth: 1, borderColor: featured ? c.gold : c.line, overflow: 'hidden', minHeight: 112 }, shadow.card]}>
      {/* Sol kısım: fotoğraf + değer ya da yalnızca değer */}
      <View style={{ width: leftW, alignSelf: 'stretch' }}>
        {business ? (
          <>
            <PhotoBox tone={business.photoTones[0]} photo={business.photo} ratio={null} style={{ flex: 1 }} />
            <LinearGradient colors={gradients(c).scrim} locations={[0, 0.45, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} pointerEvents="none" />
          </>
        ) : (
          <LinearGradient colors={featured ? [c.gold, c.gold] : gradients(c).brand} style={{ flex: 1 }} />
        )}
        {value ? (
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: business ? space[2] : undefined, top: business ? undefined : 0, height: business ? undefined : '100%', alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="title2" style={{ color: featured && !business ? c.onGold : '#ffffff', fontSize: value.length > 4 ? 18 : 22 }}>
              {value}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={{ width: 10 }} />
      <DashedLine color={featured ? c.gold : c.lineStrong} />
      <View style={{ flex: 1, padding: space[3], paddingLeft: space[4], gap: space[1], justifyContent: 'center' }}>{children}</View>
      <Notch edge="top" x={leftW + 5.5} color={notchColor ?? c.surface} border={edge} />
      <Notch edge="bottom" x={leftW + 5.5} color={notchColor ?? c.surface} border={edge} />
    </View>
  );
}

/** Kampanya kartı (kupon): işletme fotoğrafı solda, kesik çizgi, kampanya başlığı ve bitiş sağda. */
export function CampaignCard({ campaign, featured }: { campaign: CampaignWithBusiness; featured?: boolean }) {
  const b = campaign.business;
  return (
    <Link href={{ pathname: '/isletme/[slug]', params: { slug: b.slug } }} asChild>
      <PressableScale accessibilityRole="link" accessibilityLabel={`${campaign.title}, ${b.name}`}>
        <Coupon campaign={campaign} featured={featured} business={b}>
          <View style={{ flexDirection: 'row', gap: space[1], flexWrap: 'wrap' }}>
            {featured ? <GoldBadge label="Öne çıkan" /> : null}
            <EndsBadge campaign={campaign} />
          </View>
          <Text variant="title3" numberOfLines={2}>
            {campaign.title}
          </Text>
          <Text variant="bodySm" color="inkMuted" numberOfLines={1}>
            {b.name} · {getDistrict(b.districtId)?.name}
          </Text>
        </Coupon>
      </PressableScale>
    </Link>
  );
}

/** Ana sayfa vitrin kartı: tam genişlik, fotoğraf arka planlı, büyük kampanya başlığı. iOS 18+'da detaya zoom geçişi. */
export function FeaturedCard({ campaign, width }: { campaign: CampaignWithBusiness; width: number }) {
  const c = useColors();
  const b = campaign.business;
  const value = campaignValue(campaign);
  return (
    <Link href={{ pathname: '/isletme/[slug]', params: { slug: b.slug } }} asChild>
      <Link.AppleZoom>
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel={`Öne çıkan: ${campaign.title}, ${b.name}`}
          style={StyleSheet.flatten([{ width, height: Math.round(width * 0.66), borderRadius: radius.xl, overflow: 'hidden', backgroundColor: c.surfaceSunken }, shadow.raised])}>
          <PhotoBox tone={b.photoTones[0]} photo={b.photo} ratio={null} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <LinearGradient colors={gradients(c).scrim} locations={[0.2, 0.5, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} pointerEvents="none" />
          <View style={{ position: 'absolute', top: space[3], left: space[3], right: space[3], flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <GoldBadge label="Öne çıkan" />
            {value ? (
              <View style={{ backgroundColor: c.brand, borderRadius: radius.pill, paddingHorizontal: space[3], paddingVertical: space[1] }}>
                <Text variant="label" color="onBrand">
                  {value}
                </Text>
              </View>
            ) : null}
          </View>
          <View style={{ position: 'absolute', left: space[4], right: space[4], bottom: space[4], gap: space[1] }}>
            <Text variant="title1" numberOfLines={2} style={{ color: '#ffffff' }}>
              {campaign.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Text variant="bodySm" numberOfLines={1} style={{ color: 'rgba(255,255,255,0.88)', flexShrink: 1 }}>
                {b.name} · {getDistrict(b.districtId)?.name}
              </Text>
              <EndsBadge campaign={campaign} />
            </View>
          </View>
        </PressableScale>
      </Link.AppleZoom>
    </Link>
  );
}
