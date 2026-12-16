import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Anahtar, Kutu, SecimGrubu } from '@/components/ekosistem/form';
import { Icon } from '@/components/icon';
import { Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { listBusinesses } from '@/data';
import {
  carkHatalari,
  formatYuzde,
  odulAdi,
  odulTuruEtiketi,
  sansToplami,
  sayiOku,
  sayiYaz,
  varsayilanOduller,
  type CarkOdulu,
  type OdulTuru,
} from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/** Formda sayılar metin olarak tutulur; kaydederken okunur. */
type Taslak = Omit<CarkOdulu, 'deger' | 'sans' | 'stok'> & { deger: string; sans: string; stok: string };

const taslagaCevir = (o: CarkOdulu): Taslak => ({ ...o, deger: sayiYaz(o.deger), sans: sayiYaz(o.sans), stok: o.stok == null ? '' : String(o.stok) });

const oduleCevir = (t: Taslak): CarkOdulu => ({
  ...t,
  deger: t.tur === 'coin' || t.tur === 'plus-gunu' ? sayiOku(t.deger) : 0,
  sans: sayiOku(t.sans),
  stok: t.stok.trim() === '' ? null : sayiOku(t.stok),
  businessId: t.tur === 'isyeri' ? t.businessId : undefined,
});

const turler: { id: OdulTuru; ad: string }[] = (Object.keys(odulTuruEtiketi) as OdulTuru[]).map((id) => ({ id, ad: odulTuruEtiketi[id] }));

const tarihGecerli = (s: string) => s.trim() === '' || (/^\d{4}-\d{2}-\d{2}$/.test(s.trim()) && !Number.isNaN(Date.parse(s.trim())));

/** Yönetici: çark ödülleri düzenleyici. Şanslar toplamı %100 değilse kaydetmez. */
export default function CarkOdulleri() {
  const c = useColors();
  const { user } = useAuth();
  const { ayarlar, guncelle } = useAyarlar();
  const [liste, setListe] = useState<Taslak[]>(() => ayarlar.cark.oduller.map(taslagaCevir));
  const [baslangic, setBaslangic] = useState(ayarlar.cark.baslangic ?? '');
  const [bitis, setBitis] = useState(ayarlar.cark.bitis ?? '');
  const [degisti, setDegisti] = useState(false);
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const isletmeler = listBusinesses().filter((b) => b.ownerId);
  const oduller = liste.map(oduleCevir);
  const toplam = sansToplami(oduller);
  const hatalar = [
    ...carkHatalari(oduller, { baslangic: baslangic.trim() || undefined, bitis: bitis.trim() || undefined }),
    ...(!tarihGecerli(baslangic) || !tarihGecerli(bitis) ? ['Tarihleri YYYY-AA-GG biçiminde yazın ya da boş bırakın.'] : []),
  ];

  const degistir = (id: string, p: Partial<Taslak>) => {
    setListe((l) => l.map((t) => (t.id === id ? { ...t, ...p } : t)));
    setDegisti(true);
  };

  const ekle = () => {
    setListe((l) => [...l, { id: `odul-${Date.now()}`, ad: '', tur: 'coin', deger: '10', sans: '0', stok: '', aktif: true }]);
    setDegisti(true);
  };

  const kaydet = () => {
    if (hatalar.length) {
      haptics.medium();
      Alert.alert('Kaydedilemedi', hatalar.join('\n'));
      return;
    }
    guncelle((a) => ({ ...a, cark: { ...a.cark, oduller, baslangic: baslangic.trim() || undefined, bitis: bitis.trim() || undefined } }));
    setDegisti(false);
    haptics.success();
    Alert.alert('Kaydedildi', 'Çark müşterilerde hemen güncellendi.');
  };

  const tamam = Math.abs(toplam - 100) < 0.01;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], backgroundColor: tamam ? c.successSoft : c.warningSoft, borderRadius: radius.lg, padding: space[4] }}>
        <Icon ios={tamam ? 'checkmark.circle.fill' : 'exclamationmark.triangle.fill'} md={tamam ? 'check_circle' : 'warning'} color={tamam ? c.success : c.warning} />
        <View style={{ flex: 1 }}>
          <Text variant="title3" color={tamam ? 'success' : 'warning'}>
            Şans toplamı: %{formatYuzde(toplam)}
          </Text>
          <Text variant="caption" color="inkMuted">
            Aktif ödüllerin toplamı tam %100 olmalı. Stoku biten ödülün payı “Tekrar dene”ye kayar.
          </Text>
        </View>
      </View>

      {liste.map((t, i) => {
        const o = oduleCevir(t);
        return (
          <Kutu key={t.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
              <Text variant="title3" style={{ flex: 1 }} numberOfLines={1}>
                {i + 1}. {odulAdi(ayarlar, o)}
              </Text>
              {!t.aktif ? <Badge label="Pasif" tone="neutral" /> : null}
            </View>
            <SecimGrubu etiket="Tür" secenekler={turler} deger={t.tur} onChange={(tur) => degistir(t.id, { tur })} />
            {t.tur !== 'coin' ? (
              <TextField label={t.tur === 'isyeri' ? 'Ödülün adı' : 'Ad (isteğe bağlı)'} value={t.ad} onChangeText={(ad) => degistir(t.id, { ad })} placeholder={t.tur === 'isyeri' ? 'Örn. Ücretsiz filtre kahve' : odulAdi(ayarlar, { ...o, ad: '' })} />
            ) : null}
            <TextField label="Çarktaki kısa yazı (isteğe bağlı)" value={t.kisa ?? ''} onChangeText={(kisa) => degistir(t.id, { kisa })} placeholder="Boşsa otomatik" maxLength={10} />
            {t.tur === 'coin' || t.tur === 'plus-gunu' ? (
              <TextField label={t.tur === 'coin' ? `Değer (${ayarlar.coin.ad})` : 'Değer (gün)'} value={t.deger} onChangeText={(deger) => degistir(t.id, { deger })} keyboardType="number-pad" />
            ) : null}
            {t.tur === 'isyeri' ? (
              <View style={{ gap: space[2] }}>
                <Text variant="label">İşletme</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                  {isletmeler.map((b) => (
                    <Chip key={b.id} label={b.name} selected={t.businessId === b.id} onPress={() => degistir(t.id, { businessId: b.id })} />
                  ))}
                </View>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <View style={{ flex: 1 }}>
                <TextField label="Çıkma şansı (%)" value={t.sans} onChangeText={(sans) => degistir(t.id, { sans })} keyboardType="decimal-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <TextField label="Stok" value={t.stok} onChangeText={(stok) => degistir(t.id, { stok })} keyboardType="number-pad" placeholder="Sınırsız" />
              </View>
            </View>
            <Anahtar etiket="Aktif" aciklama="Pasif ödül çarkta görünmez ve toplam şansa sayılmaz." deger={t.aktif} onChange={(aktif) => degistir(t.id, { aktif })} />
            <Button
              title="Ödülü sil"
              variant="text"
              size="sm"
              style={{ alignSelf: 'flex-start' }}
              onPress={() => {
                setListe((l) => l.filter((x) => x.id !== t.id));
                setDegisti(true);
              }}
            />
          </Kutu>
        );
      })}

      <Button title="Ödül ekle" variant="outline" icon={{ ios: 'plus', md: 'add' }} onPress={ekle} />

      <Section title="Tarih aralığı">
        <Kutu>
          <TextField label="Başlangıç (YYYY-AA-GG)" value={baslangic} onChangeText={(s) => (setBaslangic(s), setDegisti(true))} placeholder="Boş: hemen" />
          <TextField label="Bitiş (YYYY-AA-GG)" value={bitis} onChangeText={(s) => (setBitis(s), setDegisti(true))} placeholder="Boş: süresiz" />
        </Kutu>
      </Section>

      {hatalar.length ? (
        <View style={{ backgroundColor: c.dangerSoft, borderRadius: radius.lg, padding: space[4], gap: space[1] }}>
          <Text variant="label" color="danger">
            Kaydetmeden önce düzeltin
          </Text>
          {hatalar.map((h) => (
            <Text key={h} variant="bodySm">
              • {h}
            </Text>
          ))}
        </View>
      ) : null}

      <Button title="Kaydet" size="lg" disabled={hatalar.length > 0 || !degisti} onPress={kaydet} />
      <Button
        title="Varsayılan ödüllere dön"
        variant="text"
        onPress={() => {
          setListe(varsayilanOduller.map(taslagaCevir));
          setBaslangic('');
          setBitis('');
          setDegisti(true);
        }}
      />
      <Button title="Vazgeç" variant="text" onPress={() => router.back()} />
    </Screen>
  );
}
