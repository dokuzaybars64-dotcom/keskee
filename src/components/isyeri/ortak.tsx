import { useState } from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/badge';
import { BelgeAlani } from '@/components/belge-alani';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { campaignsOfBusiness, formatDate, type Campaign, type CampaignStatus } from '@/data';
import { useBasvurular, useIsletmeHesabi, type BelgeDosyasi } from '@/lib/basvurular';
import { radius, space, useColors } from '@/theme';

export const kampanyaDurumu: Record<CampaignStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'info' }> = {
  yayinda: { label: 'Yayında', tone: 'success' },
  'onay-bekliyor': { label: 'Onay bekliyor', tone: 'warning' },
  taslak: { label: 'Taslak', tone: 'info' },
  'suresi-doldu': { label: 'Süresi doldu', tone: 'neutral' },
};

/** Giriş yapmış iş yerinin kampanyaları (örnek veride yalnızca deneme işletmesinin kampanyası var). */
export function useKampanyalarim(): Campaign[] {
  const { business } = useIsletmeHesabi();
  return business ? campaignsOfBusiness(business.id, false) : [];
}

export function KampanyaSatiri({ k }: { k: Campaign }) {
  const c = useColors();
  const s = kampanyaDurumu[k.status];
  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[1], backgroundColor: c.surfaceRaised }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] }}>
        <Text variant="title3" style={{ flex: 1 }}>
          {k.title}
        </Text>
        <Badge label={s.label} tone={s.tone} />
      </View>
      <Text variant="caption" color="inkMuted">
        {formatDate(k.startsAt)} - {formatDate(k.endsAt)}
      </Text>
    </View>
  );
}

export function Stat({ label, value }: { label: string; value: number | string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.brandWash, borderRadius: radius.lg, padding: space[3], gap: 2 }}>
      <Text variant="title1" color="brandText">
        {value}
      </Text>
      <Text variant="caption" color="inkMuted">
        {label}
      </Text>
    </View>
  );
}

/**
 * Hesap onaylı değilse durum kutusu: bekleyen için bilgi, reddedilen için neden ve
 * yeni vergi levhası yükleyip yeniden gönderme. Onaylı hesapta hiçbir şey göstermez.
 */
export function HesapDurumu() {
  const c = useColors();
  const { basvuru, durum } = useIsletmeHesabi();
  const { yenidenGonder } = useBasvurular();
  const [yeni, setYeni] = useState<BelgeDosyasi | undefined>();

  if (durum === 'onayli') return null;

  if (durum === 'beklemede') {
    return (
      <View style={{ backgroundColor: c.warningSoft, borderRadius: radius.xl, padding: space[4], gap: space[2] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Icon ios="hourglass" md="hourglass_top" color={c.warning} size={20} />
          <Text variant="title3" color="warning">
            Başvurunuz inceleniyor
          </Text>
        </View>
        <Text variant="bodySm">
          Vergi levhanız yönetici tarafından kontrol ediliyor. Onaylanınca kampanyalarınızı yayına gönderebilirsiniz; şimdilik taslak hazırlayabilirsiniz.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: c.dangerSoft, borderRadius: radius.xl, padding: space[4], gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <Icon ios="xmark.octagon" md="cancel" color={c.danger} size={20} />
        <Text variant="title3" color="danger">
          Başvurunuz reddedildi
        </Text>
      </View>
      {basvuru?.rejectReason ? <Text variant="bodySm">Neden: {basvuru.rejectReason}</Text> : null}
      <Text variant="bodySm" color="inkMuted">
        Doğru ve okunaklı vergi levhasını yükleyip yeniden gönderin.
      </Text>
      <BelgeAlani value={yeni} onChange={setYeni} />
      <Button
        title="Yeniden gönder"
        disabled={!yeni || !basvuru}
        onPress={() => {
          if (basvuru && yeni) {
            yenidenGonder(basvuru.id, yeni);
            setYeni(undefined);
          }
        }}
      />
    </View>
  );
}
