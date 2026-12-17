import { Link } from 'expo-router';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { anYazi, daysLeft, erkenErisimSuruyor, gecerlilikYazi, getCategory, getDistrict, plusKilidi, type Business, type Campaign, type CampaignWithBusiness } from '@/data';
import { useBenimCuzdanim } from '@/ekosistem/cuzdan';
import { useMekanGorseli } from '@/ekosistem/fotograflar';
import { useIsletmeRozeti } from '@/ekosistem/rozet';
import { useFavorite } from '@/lib/use-favorite';
import { openMap, shareVenue } from '@/lib/venue-actions';
import { radius, space, useColors } from '@/theme';
import { MaviTik } from './ekosistem/mavi-tik';
import { Icon } from './icon';
import { PhotoBox } from './photo-box';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

/** Bitişe kalan süre, düz yazı: "Bugün son gün", "3 gün kaldı". 7 günden uzaksa bitiş tarihi gösterilmez. */
export function endsText(campaign: Campaign) {
  const d = daysLeft(campaign);
  if (d <= 0) return 'Bugün son gün';
  if (d === 1) return 'Yarın bitiyor';
  if (d <= 7) return `${d} gün kaldı`;
  return null;
}

export function EndsBadge({ campaign }: { campaign: Campaign }) {
  const t = endsText(campaign);
  if (!t) return null;
  return (
    <Text variant="label" color="brandText">
      {t}
    </Text>
  );
}

/** Küçük, düz altın etiket (Premium, Öne çıkan, Plus). */
export function GoldBadge({ label }: { label: string }) {
  const c = useColors();
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: c.gold, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 }}>
      <Text variant="caption" style={{ color: c.onGold, fontSize: 11, lineHeight: 14, fontFamily: 'PlusJakartaSans_700Bold' }}>
        {label}
      </Text>
    </View>
  );
}

/**
 * keskee Plus işareti: küçük taç ve altın yazı. Plus'a özel kampanyada her zaman; erken erişimde
 * Plus olmayana "herkese yarın 10:00", Plus üyesine "erken erişim" yazar. Erken erişim bitince yok.
 */
export function PlusIsareti({ campaign }: { campaign: Campaign }) {
  const c = useColors();
  const { plus } = useBenimCuzdanim();
  if (!campaign.plus) return null;
  const kilit = plusKilidi(campaign, plus);
  const metin =
    campaign.plus === 'ozel'
      ? 'Plus’a özel'
      : kilit?.tur === 'erken'
        ? `Plus’ta şimdi · herkese ${anYazi(kilit.acilis)}`
        : erkenErisimSuruyor(campaign)
          ? 'Plus erken erişim'
          : null;
  if (!metin) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Icon ios="crown.fill" md="workspace_premium" size={12} color={c.goldText} />
      <Text variant="caption" color="goldText" style={{ fontFamily: 'PlusJakartaSans_700Bold' }}>
        {metin}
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

/** Değeri olmayan kampanyalar (ikram, hediye) için kısa söz. */
const valueOrWord = (k: Campaign) => campaignValue(k) ?? 'ikram';

/** Mekan kartı: fotoğraf üstte, ad ve bilgiler altında (fotoğrafın üstüne yazı yok). */
export function VenueCard({ business, liveCount, width, mesafe }: { business: Business; liveCount: number; width?: number; /** "350 m" gibi; Yakınımda açıkken. */ mesafe?: string }) {
  const c = useColors();
  const fav = useFavorite(business.id);
  const rozet = useIsletmeRozeti(business);
  const gorsel = useMekanGorseli(business);
  const href = { pathname: '/isletme/[slug]', params: { slug: business.slug } } as const;
  const category = getCategory(business.categoryId)?.name;
  const district = getDistrict(business.districtId)?.name;

  const card = (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`${business.name}, ${district}`}
      // Link asChild (Slot) dizi stil kabul etmez: düzleştir.
      style={StyleSheet.flatten([{ width, gap: space[2] } satisfies ViewStyle])}>
      <View style={{ borderRadius: radius.md, overflow: 'hidden', backgroundColor: c.surfaceSunken }}>
        <PhotoBox tone={business.photoTones[0]} photo={gorsel} ratio={4 / 5} categoryId={business.categoryId} name={business.name} />
        {rozet.premium ? (
          <View style={{ position: 'absolute', top: space[2], left: space[2] }}>
            <GoldBadge label="Premium" />
          </View>
        ) : null}
      </View>
      <View style={{ gap: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text variant="title3" numberOfLines={1} style={{ flexShrink: 1 }}>
            {business.name}
          </Text>
          {rozet.maviTik.var ? <MaviTik size={14} /> : null}
        </View>
        <Text variant="caption" color="inkMuted" numberOfLines={1}>
          {mesafe ? `${mesafe} · ` : ''}
          {district} · {category}
        </Text>
        {liveCount > 0 ? (
          <Text variant="label" color="brandText" style={{ marginTop: 2 }}>
            {liveCount} kampanya
          </Text>
        ) : null}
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

/** Kupon kenarındaki yarım daire çentik ("kes" buradan): zemin renginde daire, kart kenarını kırpar. */
export function Notch({ edge, x, color, border }: { edge: 'top' | 'bottom'; x: number; color: string; border: string }) {
  const d = 14;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: x - d / 2, [edge]: -d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: color, borderWidth: 1, borderColor: border }}
    />
  );
}

/** Kesik çizgi (dikey). */
export function DashedLine({ color }: { color: string }) {
  return (
    <View pointerEvents="none" style={{ width: 1, alignSelf: 'stretch', marginVertical: space[2], justifyContent: 'space-between', overflow: 'hidden' }}>
      {Array.from({ length: 16 }, (_, i) => (
        <View key={i} style={{ width: 1, height: 3, backgroundColor: color }} />
      ))}
    </View>
  );
}

const VALUE_W = 92;

/**
 * Kupon: solda büyük değer (%30, 1+1, 180 ₺), kesik çizgi, sağda içerik. Gölge ve degrade yok;
 * öne çıkan kupon yalnızca altın kenar ve küçük etiketle ayrılır.
 */
export function Coupon({
  campaign,
  featured,
  children,
  notchColor,
  aside,
}: {
  campaign: Campaign;
  featured?: boolean;
  /** Eski kullanım uyumu için; fotoğraf artık kuponun içinde gösterilmez. */
  business?: Business;
  children: React.ReactNode;
  /** Çentik rengi: kartın durduğu zeminin rengi. */
  notchColor?: string;
  /** Sağ kenarda küçük öğe (ör. küçük fotoğraf). */
  aside?: React.ReactNode;
}) {
  const c = useColors();
  const value = valueOrWord(campaign);
  const edge = featured ? c.gold : c.line;
  const long = value.length > 4;
  return (
    <View style={{ flexDirection: 'row', borderRadius: radius.md, backgroundColor: c.surfaceRaised, borderWidth: 1, borderColor: edge, minHeight: 96 }}>
      <View style={{ width: VALUE_W, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[1] }}>
        <Text
          variant={long || value === 'ikram' ? 'numeralSm' : 'numeral'}
          color="brandText"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: value === 'ikram' ? 20 : long ? 24 : 36, lineHeight: long || value === 'ikram' ? 26 : 38 }}>
          {value}
        </Text>
      </View>
      <DashedLine color={featured ? c.gold : c.lineStrong} />
      <View style={{ flex: 1, padding: space[3], paddingLeft: space[4], gap: 3, justifyContent: 'center' }}>{children}</View>
      {aside ? <View style={{ justifyContent: 'center', paddingRight: space[3] }}>{aside}</View> : null}
      <Notch edge="top" x={VALUE_W} color={notchColor ?? c.surface} border={edge} />
      <Notch edge="bottom" x={VALUE_W} color={notchColor ?? c.surface} border={edge} />
    </View>
  );
}

/** Kampanya kartı (kupon): değer solda, başlık, işletme ve kalan süre ortada, küçük fotoğraf sağda. */
export function CampaignCard({ campaign, featured, mesafe }: { campaign: CampaignWithBusiness; featured?: boolean; mesafe?: string }) {
  const c = useColors();
  const b = campaign.business;
  const gorsel = useMekanGorseli(b);
  const gecerlilik = gecerlilikYazi(campaign);
  return (
    <Link href={{ pathname: '/kampanya/[id]', params: { id: campaign.id } }} asChild>
      <PressableScale accessibilityRole="link" accessibilityLabel={`${campaign.title}, ${b.name}`}>
        <Coupon
          campaign={campaign}
          featured={featured}
          aside={
            <View style={{ width: 52, height: 52, borderRadius: radius.sm, overflow: 'hidden' }}>
              <PhotoBox tone={b.photoTones[0]} photo={gorsel} ratio={1} categoryId={b.categoryId} compact />
            </View>
          }>
          {featured ? <GoldBadge label="Öne çıkan" /> : null}
          <PlusIsareti campaign={campaign} />
          <Text variant="title3" numberOfLines={2}>
            {campaign.title}
          </Text>
          <Text variant="bodySm" color="inkMuted" numberOfLines={1}>
            {b.name} · {mesafe ?? getDistrict(b.districtId)?.name}
          </Text>
          {gecerlilik ? (
            <Text variant="caption" style={{ color: gecerlilik.simdi ? c.success : c.inkMuted }}>
              {gecerlilik.metin}
            </Text>
          ) : null}
          <EndsBadge campaign={campaign} />
        </Coupon>
      </PressableScale>
    </Link>
  );
}

/**
 * Vitrin kartı: büyük fotoğraf, köşesinde eğik bir "damga" ile değer; başlık ve işletme fotoğrafın altında.
 * iOS 18+'da detaya zoom geçişi.
 */
export function FeaturedCard({ campaign, width }: { campaign: CampaignWithBusiness; width: number }) {
  const c = useColors();
  const b = campaign.business;
  const gorsel = useMekanGorseli(b);
  const value = valueOrWord(campaign);
  const ends = endsText(campaign);
  return (
    <Link href={{ pathname: '/kampanya/[id]', params: { id: campaign.id } }} asChild>
      <Link.AppleZoom>
        <PressableScale accessibilityRole="link" accessibilityLabel={`Öne çıkan: ${campaign.title}, ${b.name}`} style={{ width, gap: space[3] }}>
          <View style={{ borderRadius: radius.md, overflow: 'hidden', backgroundColor: c.surfaceSunken }}>
            <PhotoBox tone={b.photoTones[0]} photo={gorsel} ratio={4 / 3} categoryId={b.categoryId} name={b.name} />
          </View>
          {/* Damga: fotoğrafın sol alt köşesine taşan, hafif eğik değer etiketi */}
          <View
            style={{
              position: 'absolute',
              left: space[3],
              top: width * 0.75 - 30,
              backgroundColor: c.brand,
              paddingHorizontal: space[3],
              paddingVertical: space[1],
              borderRadius: radius.sm,
              transform: [{ rotate: '-4deg' }],
            }}>
            <Text variant="numeralSm" color="onBrand">
              {value}
            </Text>
          </View>
          <View style={{ gap: 2, paddingTop: space[2] }}>
            <Text variant="title2" numberOfLines={2}>
              {campaign.title}
            </Text>
            <Text variant="bodySm" color="inkMuted" numberOfLines={1}>
              {b.name} · {getDistrict(b.districtId)?.name}
              {ends ? '  ' : ''}
              {ends ? (
                <Text variant="label" color="brandText">
                  {ends}
                </Text>
              ) : null}
            </Text>
          </View>
        </PressableScale>
      </Link.AppleZoom>
    </Link>
  );
}
