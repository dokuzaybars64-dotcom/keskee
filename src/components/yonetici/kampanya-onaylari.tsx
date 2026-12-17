import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { formatDate, getDistrict } from '@/data';
import { etkinPaket, paketAdi } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBasvurular } from '@/lib/basvurular';
import { useBildirim, type GonderimSonucu } from '@/lib/bildirim';
import { haptics } from '@/lib/haptics';
import { bildirimHakkiVar } from '@/lib/isletme-paketi';
import { useKampanyaTalepleri, type KampanyaTalebi } from '@/lib/kampanya-talepleri';
import { radius, space, useColors } from '@/theme';

const buTelefonda: Record<GonderimSonucu, string> = {
  gonderildi: 'Bu telefonda birkaç saniye içinde bildirim olarak görünecek.',
  'tercih-kapali': 'Bu telefondaki müşteri bildirimleri kapalı olduğu için burada görünmeyecek.',
  'hedef-disi': 'Bu telefondaki müşterinin tercihi (ilçe / favoriler) bu kampanyayı kapsamadığı için burada görünmeyecek.',
  'izin-yok': 'Bu telefonda bildirim izni olmadığı için burada görünmeyecek.',
};

/**
 * Yönetici: iş yerlerinin onaya gönderdiği kampanyalar. Onaylanan kampanya yayına girer;
 * işletme Pro / Pro Plus ise ve bildirimi açık bıraktıysa müşterilere bir kez bildirim gider.
 */
export function KampanyaOnaylari() {
  const { talepler } = useKampanyaTalepleri();
  const bekleyen = talepler.filter((t) => t.status === 'onay-bekliyor');
  return (
    <Section title={`Onay bekleyen kampanyalar (${bekleyen.length})`}>
      {bekleyen.length === 0 ? (
        <Text variant="bodySm" color="inkMuted">
          Şu an onay bekleyen kampanya yok.
        </Text>
      ) : (
        bekleyen.map((t) => <TalepKarti key={t.id} t={t} />)
      )}
    </Section>
  );
}

function TalepKarti({ t }: { t: KampanyaTalebi }) {
  const c = useColors();
  const { onayla, reddet, bildirimGonderildi } = useKampanyaTalepleri();
  const { isletmeAyari } = useAyarlar();
  const { basvurular } = useBasvurular();
  const { kampanyaBildir } = useBildirim();
  const [redAcik, setRedAcik] = useState(false);
  const [neden, setNeden] = useState('');
  const [hata, setHata] = useState<string | undefined>();

  const anahtar = t.businessId ?? basvurular.find((b) => b.ownerId === t.ownerId)?.id;
  const paket = anahtar ? etkinPaket(isletmeAyari(anahtar)) : 'ucretsiz';
  const bildirimGidecek = t.bildirim && bildirimHakkiVar(paket) && !t.bildirimGonderildi;

  const onaylaVeBildir = async () => {
    onayla(t.id);
    haptics.success();
    if (!bildirimGidecek) {
      Alert.alert(
        'Kampanya yayında',
        t.bildirim && !bildirimHakkiVar(paket) ? 'İşletmenin paketi Ücretsiz olduğu için bildirim gönderilmedi.' : 'Bu kampanya için bildirim istenmedi.',
      );
      return;
    }
    // Gerçek sistemde sunucu, tercihi uygun tüm müşterilere gönderir; burada bu telefonda taklit edilir.
    const sonuc = await kampanyaBildir({
      isletmeAdi: t.isletmeAdi,
      baslik: t.title,
      businessId: t.businessId,
      districtId: t.districtId,
      url: t.businessSlug ? `/isletme/${t.businessSlug}` : '/',
    });
    bildirimGonderildi(t.id);
    Alert.alert('Kampanya yayında, bildirim gönderildi', buTelefonda[sonuc]);
  };

  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[2], backgroundColor: c.surfaceRaised }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space[2] }}>
        <Text variant="title3" style={{ flex: 1 }}>
          {t.title}
        </Text>
        <Badge label={paketAdi[paket]} tone={paket === 'ucretsiz' ? 'neutral' : 'gold'} />
      </View>
      <Text variant="caption" color="inkMuted">
        {[t.isletmeAdi, getDistrict(t.districtId ?? '')?.name, `${formatDate(t.startsAt)} - ${formatDate(t.endsAt)}`].filter(Boolean).join(' · ')}
      </Text>
      {t.description ? <Text variant="bodySm">{t.description}</Text> : null}
      {t.plus ? (
        <Text variant="caption" color="goldText">
          {t.plus === 'ozel' ? 'Yalnızca Plus üyeleri' : 'Plus üyelerine erken erişim'}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1] }}>
        <Icon ios={bildirimGidecek ? 'bell.badge.fill' : 'bell.slash'} md={bildirimGidecek ? 'notifications_active' : 'notifications_off'} size={14} color={bildirimGidecek ? c.brand : c.inkMuted} />
        <Text variant="caption" color={bildirimGidecek ? 'brandText' : 'inkMuted'}>
          {bildirimGidecek ? 'Onaylanınca müşterilere bildirim gidecek' : 'Bildirim gitmeyecek'}
        </Text>
      </View>
      {redAcik ? (
        <View style={{ gap: space[2] }}>
          <TextField label="Red nedeni" value={neden} onChangeText={setNeden} error={hata} placeholder="Örn. Tarihler hatalı" />
          <View style={{ flexDirection: 'row', gap: space[2] }}>
            <Button title="Vazgeç" variant="text" size="sm" onPress={() => setRedAcik(false)} />
            <Button
              title="Reddet"
              variant="outline"
              size="sm"
              onPress={() => {
                if (neden.trim().length < 5) return setHata('İş yerinin göreceği nedeni yazın.');
                reddet(t.id, neden.trim());
                haptics.medium();
              }}
            />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: space[2] }}>
          <Button title="Onayla" size="sm" style={{ flex: 1 }} onPress={onaylaVeBildir} />
          <Button title="Reddet" variant="outline" size="sm" style={{ flex: 1 }} onPress={() => setRedAcik(true)} />
        </View>
      )}
    </View>
  );
}
