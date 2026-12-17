import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { SecimGrubu } from '@/components/ekosistem/form';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import type { CampaignType } from '@/data';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { useIsletmeHesabi } from '@/lib/basvurular';
import { useIsletmePaketi } from '@/lib/isletme-paketi';
import { useKampanyaTalepleri } from '@/lib/kampanya-talepleri';
import { radius, space, useColors } from '@/theme';

const types: { id: CampaignType; label: string }[] = [
  { id: 'yuzde', label: 'Yüzde indirim' },
  { id: 'sabit-fiyat', label: 'Sabit fiyat' },
  { id: 'bir-alana-bir', label: '1 alana 1 bedava' },
  { id: 'diger', label: 'Diğer' },
];

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export default function NewCampaign() {
  const c = useColors();
  const { user } = useAuth();
  const { durum, ad, basvuru, business } = useIsletmeHesabi();
  const { ad: paketAdi, bildirimHakki } = useIsletmePaketi();
  const { ekle } = useKampanyaTalepleri();
  const { ayarlar: a } = useAyarlar();
  const [kimler, setKimler] = useState<'herkes' | 'ozel' | 'erken'>('herkes');
  const kimSecenekleri = [
    { id: 'herkes' as const, ad: 'Herkes' },
    ...(a.plus.ozelKampanya ? [{ id: 'ozel' as const, ad: 'Yalnızca Plus üyeleri' }] : []),
    ...(a.plus.erkenErisim ? [{ id: 'erken' as const, ad: `Plus’a ${a.plus.erkenSaat} saat önce` }] : []),
  ];
  // Onay bekleyen ya da reddedilen iş yeri kampanya yayınlayamaz, yalnızca taslak kaydeder.
  const onayli = durum === 'onayli';
  const [f, setF] = useState({ title: '', description: '', type: 'yuzde' as CampaignType, value: '', startsAt: '', endsAt: '', conditions: '' });
  const [bildirim, setBildirim] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  if (!user || user.role !== 'isyeri') return <Redirect href="/giris" />;

  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const needsValue = f.type === 'yuzde' || f.type === 'sabit-fiyat';
  const bildirimAcik = bildirimHakki && bildirim;

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.title.trim().length < 5) e.title = 'Başlık en az 5 karakter olmalı.';
    if (needsValue && !(Number(f.value) > 0)) e.value = f.type === 'yuzde' ? 'İndirim yüzdesini yazın.' : 'Fiyatı TL olarak yazın.';
    if (f.type === 'yuzde' && Number(f.value) > 100) e.value = 'Yüzde 100\'den büyük olamaz.';
    if (!isDate(f.startsAt)) e.startsAt = 'Tarihi YYYY-AA-GG biçiminde yazın.';
    if (!isDate(f.endsAt)) e.endsAt = 'Tarihi YYYY-AA-GG biçiminde yazın.';
    else if (isDate(f.startsAt) && f.endsAt < f.startsAt) e.endsAt = 'Bitiş, başlangıçtan önce olamaz.';
    setErrors(e);
    if (Object.keys(e).length) return;
    ekle({
      ownerId: user.id,
      isletmeAdi: ad,
      businessId: business?.id,
      businessSlug: business?.slug,
      districtId: basvuru?.districtId ?? business?.districtId,
      title: f.title.trim(),
      description: f.description.trim(),
      type: f.type,
      value: needsValue ? Number(f.value) : undefined,
      startsAt: f.startsAt,
      endsAt: f.endsAt,
      conditions: f.conditions.trim() || undefined,
      plus: kimler === 'herkes' ? undefined : kimler,
      status: onayli ? 'onay-bekliyor' : 'taslak',
      bildirim: bildirimAcik,
    });
    setSent(true);
  };

  if (sent) {
    return (
      <Screen>
        <View style={{ backgroundColor: c.successSoft, borderRadius: radius.xl, padding: space[6], gap: space[3] }}>
          <Text variant="title2" color="success">{onayli ? 'Kampanya onaya gönderildi' : 'Taslak kaydedildi'}</Text>
          <Text>
            “{f.title}”{' '}
            {onayli
              ? 'yönetici onayından sonra ana sayfada ve ilçe listesinde görünecek.'
              : 'taslak olarak kaydedildi. Hesabınız onaylanınca yayına gönderebilirsiniz.'}
          </Text>
          {onayli && bildirimAcik ? (
            <Text variant="bodySm" color="inkMuted">
              Kampanya yayına girdiğinde bildirimi açık müşterilere bildirim gidecek.
            </Text>
          ) : null}
        </View>
        <Button title="Kampanyalarıma dön" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <TextField label="Başlık" value={f.title} onChangeText={set('title')} error={errors.title} placeholder="Örn. Filtre kahve %30 indirimli" />
      <TextField label="Açıklama" value={f.description} onChangeText={set('description')} multiline />
      <View style={{ gap: space[2] }}>
        <Text variant="label">Kampanya türü</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {types.map((t) => <Chip key={t.id} label={t.label} selected={f.type === t.id} onPress={() => set('type')(t.id)} />)}
        </View>
      </View>
      {needsValue ? (
        <TextField label={f.type === 'yuzde' ? 'İndirim (%)' : 'Fiyat (TL)'} value={f.value} onChangeText={set('value')} error={errors.value} keyboardType="numeric" />
      ) : null}
      <View style={{ flexDirection: 'row', gap: space[3] }}>
        <View style={{ flex: 1 }}><TextField label="Başlangıç" value={f.startsAt} onChangeText={set('startsAt')} error={errors.startsAt} placeholder="2026-12-20" /></View>
        <View style={{ flex: 1 }}><TextField label="Bitiş" value={f.endsAt} onChangeText={set('endsAt')} error={errors.endsAt} placeholder="2027-01-20" /></View>
      </View>
      <TextField label="Koşullar (isteğe bağlı)" value={f.conditions} onChangeText={set('conditions')} />

      {kimSecenekleri.length > 1 ? (
        <View style={{ gap: space[2] }}>
          <SecimGrubu etiket="Kimler kullanabilsin" secenekler={kimSecenekleri} deger={kimler} onChange={setKimler} />
          <Text variant="caption" color="inkMuted">
            {kimler === 'ozel'
              ? 'Herkes görür, yalnızca keskee Plus üyeleri kullanır. Sadık müşterinize küçük bir teşekkür.'
              : kimler === 'erken'
                ? `Kampanya yayına girince Plus üyeleri hemen, diğerleri ${a.plus.erkenSaat} saat sonra kullanır.`
                : 'Kampanya yayına girdiği an herkese açılır.'}
          </Text>
        </View>
      ) : null}

      {/* Bildirim: yalnızca Plus ve Pro paketlerde */}
      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.xl, padding: space[4], gap: space[3], opacity: bildirimHakki ? 1 : 0.85 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <Icon ios="bell.badge.fill" md="notifications_active" color={bildirimHakki ? c.brand : c.inkDisabled} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="label">Müşterilere bildirim gönder</Text>
            <Text variant="caption" color="inkMuted">
              {bildirimHakki ? `${paketAdi} paketiniz: kampanya yayına girince gönderilir.` : 'Pro ve Pro Plus paketlerde. Paketinizi İşletmem’den yükseltebilirsiniz.'}
            </Text>
          </View>
          {bildirimHakki ? (
            <Switch value={bildirim} onValueChange={setBildirim} trackColor={{ true: c.brand }} accessibilityLabel="Müşterilere bildirim gönder" />
          ) : (
            <View style={{ alignItems: 'flex-end', gap: space[1] }}>
              <Icon ios="lock.fill" md="lock" color={c.inkMuted} size={18} />
              <Badge label="Pro" tone="gold" />
            </View>
          )}
        </View>
        {bildirimAcik ? (
          <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[3], flexDirection: 'row', gap: space[3], alignItems: 'center' }}>
            <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="label" color="onBrand">k</Text>
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="label" numberOfLines={1} style={{ flex: 1 }}>{ad}</Text>
                <Text variant="caption" color="inkMuted">şimdi</Text>
              </View>
              <Text variant="bodySm" numberOfLines={2}>{f.title.trim() || 'Kampanya başlığınız burada görünecek'}</Text>
            </View>
          </View>
        ) : null}
      </View>

      <Button title={onayli ? 'Onaya gönder' : 'Taslak olarak kaydet'} size="lg" onPress={submit} />
    </Screen>
  );
}
