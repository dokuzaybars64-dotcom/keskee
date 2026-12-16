import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { daysLeft, getCategory, getDistrict, type Business, type Campaign, type CampaignWithBusiness } from '@/data';
import { radius, shadow, space, useColors } from '@/theme';
import { Badge } from './badge';
import { PhotoBox } from './photo-box';
import { Text } from './text';

export function EndsBadge({ campaign }: { campaign: Campaign }) {
  const d = daysLeft(campaign);
  if (d <= 0) return <Badge label="Son gün" tone="danger" />;
  if (d <= 3) return <Badge label={`Son ${d} gün`} tone="warning" />;
  return null;
}

/** Ana sayfadaki kafe ve restoran kartı: fotoğraf, ad, ilçe ve kampanya sayısı. */
export function VenueCard({ business, liveCount, width }: { business: Business; liveCount: number; width?: number }) {
  const c = useColors();
  return (
    <Link href={{ pathname: '/isletme/[slug]', params: { slug: business.slug } }} asChild>
      <Pressable
        accessibilityRole="link"
        style={StyleSheet.flatten([{ width, borderRadius: radius.lg, backgroundColor: c.surfaceRaised, overflow: 'hidden' }, shadow.card])}>
        <View>
          <PhotoBox tone={business.photoTones[0]} photo={business.photo} label={getCategory(business.categoryId)?.name} />
          {business.premium ? (
            <View style={{ position: 'absolute', top: space[2], left: space[2] }}>
              <Badge label="Premium" tone="gold" />
            </View>
          ) : null}
        </View>
        <View style={{ padding: space[3], gap: space[1] }}>
          <Text variant="title3" numberOfLines={1}>
            {business.name}
          </Text>
          <Text variant="bodySm" color="inkMuted">
            {getDistrict(business.districtId)?.name} · {getCategory(business.categoryId)?.name}
          </Text>
          {liveCount > 0 ? (
            <Text variant="label" color="brandText">
              {liveCount} kampanya
            </Text>
          ) : (
            <Text variant="label" color="inkMuted">
              Şu an kampanya yok
            </Text>
          )}
        </View>
      </Pressable>
    </Link>
  );
}

/** Kampanya kartı: işletme fotoğrafı solda, kampanya başlığı ve bitiş sağda. */
export function CampaignCard({ campaign, featured }: { campaign: CampaignWithBusiness; featured?: boolean }) {
  const c = useColors();
  const b = campaign.business;
  return (
    <Link href={{ pathname: '/isletme/[slug]', params: { slug: b.slug } }} asChild>
      <Pressable
        accessibilityRole="link"
        style={StyleSheet.flatten([
          { flexDirection: 'row', borderRadius: radius.lg, backgroundColor: featured ? c.goldSoft : c.surfaceRaised, overflow: 'hidden' },
          shadow.card,
        ])}>
        <PhotoBox tone={b.photoTones[0]} photo={b.photo} ratio={null} style={{ width: 96, alignSelf: 'stretch' }} />
        <View style={{ flex: 1, padding: space[3], gap: space[1] }}>
          <View style={{ flexDirection: 'row', gap: space[1], flexWrap: 'wrap' }}>
            {featured ? <Badge label="Öne çıkan" tone="gold" /> : null}
            <EndsBadge campaign={campaign} />
          </View>
          <Text variant="title3" numberOfLines={2}>
            {campaign.title}
          </Text>
          <Text variant="bodySm" color="inkMuted" numberOfLines={1}>
            {b.name} · {getDistrict(b.districtId)?.name}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
