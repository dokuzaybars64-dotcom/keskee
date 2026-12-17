import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BelgeAlani } from '@/components/belge-alani';
import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { LocationPicker } from '@/components/location-picker';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { categories } from '@/data';
import { useCuzdan } from '@/ekosistem/cuzdan';
import { homeOf, useAuth } from '@/lib/auth';
import { useBasvurular, type BelgeDosyasi } from '@/lib/basvurular';
import { isEmail } from '@/lib/validate';
import { radius, space, useColors } from '@/theme';

type Tur = 'musteri' | 'isyeri';

/**
 * Tek giriş ve kayıt ekranı. Kayıtta hesap türü seçilir (Müşteri / Üye iş yeri);
 * uygulama bundan sonra o moda göre açılır. İş yeri kaydında vergi levhası zorunludur.
 */
export default function SignIn() {
  const c = useColors();
  const { signIn, ilce } = useAuth();
  const { basvurular, ekle } = useBasvurular();
  const { kazan } = useCuzdan();
  const params = useLocalSearchParams<{ mod?: string; tur?: string }>();
  const [mode, setMode] = useState<'giris' | 'kayit'>(params.mod === 'kayit' ? 'kayit' : 'giris');
  const [tur, setTur] = useState<Tur>(params.tur === 'isyeri' ? 'isyeri' : 'musteri');
  const [f, setF] = useState({ name: '', email: '', password: '', business: '', taxNo: '', phone: '', categoryId: '' });
  // Tanıtımda seçilen ilçe kayıtta hazır gelsin.
  const [districtId, setDistrictId] = useState<string | undefined>(ilce);
  const [belge, setBelge] = useState<BelgeDosyasi | undefined>();
  const [kvkk, setKvkk] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const isyeri = mode === 'kayit' && tur === 'isyeri';

  const login = () => {
    const e: Record<string, string> = {};
    if (!isEmail(f.email)) e.email = 'Geçerli bir e-posta adresi yazın.';
    if (f.password.length < 6) e.password = 'Şifre en az 6 karakter olmalı.';
    setErrors(e);
    if (Object.keys(e).length) return;
    // Örnek veri: e-posta bir iş yeri başvurusuna aitse iş yeri, yönetici adresiyse yönetici olarak açılır.
    const email = f.email.trim().toLowerCase();
    const b = basvurular.find((x) => x.email.toLowerCase() === email);
    const u = b
      ? signIn(email, 'isyeri', { id: b.ownerId, name: b.businessName })
      : email === 'yonetici@ornek.com'
        ? signIn(email, 'yonetici')
        : signIn(email, 'musteri');
    router.replace(homeOf(u.role));
  };

  const register = () => {
    const e: Record<string, string> = {};
    if (!isEmail(f.email)) e.email = 'Geçerli bir e-posta adresi yazın.';
    if (f.password.length < 6) e.password = 'Şifre en az 6 karakter olmalı.';
    if (!districtId) e.district = 'İlçe seçin.';
    if (tur === 'musteri') {
      if (!f.name.trim()) e.name = 'Adınızı yazın.';
      if (!kvkk) e.kvkk = 'Devam etmek için aydınlatma metnini onaylayın.';
    } else {
      if (!f.business.trim()) e.business = 'İşletme adını yazın.';
      if (!f.categoryId) e.category = 'Kategori seçin.';
      if (!/^\d{10,11}$/.test(f.taxNo)) e.taxNo = 'Vergi numarası 10, TC kimlik numarası 11 hanedir.';
      if (!/^0?\d{10}$/.test(f.phone.replace(/\s/g, ''))) e.phone = 'Telefonu 0 ile başlayarak 11 hane yazın.';
      if (!belge) e.belge = 'Vergi levhasını yükleyin.';
      if (!kvkk) e.kvkk = 'Üye iş yeri sözleşmesini ve KVKK metnini onaylayın.';
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    if (tur === 'musteri') {
      const u = signIn(f.email, 'musteri', { name: f.name.trim(), districtId });
      // Kayıt hediyesi (miktar yönetici ayarlarından; hesap başına bir kez).
      kazan(u.id, 'kayit');
      router.replace(homeOf('musteri'));
      return;
    }
    const b = ekle({
      businessName: f.business.trim(),
      categoryId: f.categoryId,
      districtId: districtId!,
      taxNo: f.taxNo,
      phone: f.phone,
      email: f.email.trim(),
      document: belge,
    });
    signIn(b.email, 'isyeri', { id: b.ownerId, name: b.businessName });
    router.replace(homeOf('isyeri'));
  };

  const deneme = (role: 'musteri' | 'isyeri' | 'yonetici') => {
    const u =
      role === 'musteri'
        ? signIn('deneme@ornek.com', 'musteri')
        : role === 'isyeri'
          ? signIn('isyeri@ornek.com', 'isyeri')
          : signIn('yonetici@ornek.com', 'yonetici');
    router.replace(homeOf(u.role));
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: mode === 'giris' ? 'Giriş yap' : 'Kayıt ol' }} />
      <View style={{ gap: space[2] }}>
        <Text variant="title1" color="brandInk">
          {mode === 'giris' ? 'Tekrar hoş geldin' : 'Hesap oluştur'}
        </Text>
        <Text color="inkMuted">{mode === 'giris' ? 'Müşteri ya da üye iş yeri hesabınla giriş yap.' : 'keskee’yi nasıl kullanacaksın?'}</Text>
      </View>

      {mode === 'kayit' ? (
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          <TurKarti
            secili={tur === 'musteri'}
            baslik="Müşteri"
            aciklama="Kampanyaları keşfet, favorilerini kaydet"
            icon={{ ios: 'person.fill', md: 'person' }}
            onPress={() => {
              setErrors({});
              setTur('musteri');
            }}
          />
          <TurKarti
            secili={tur === 'isyeri'}
            baslik="Üye iş yeri"
            aciklama="İşletmeni ekle, kampanya yayınla"
            icon={{ ios: 'storefront.fill', md: 'storefront' }}
            onPress={() => {
              setErrors({});
              setTur('isyeri');
            }}
          />
        </View>
      ) : null}

      <View style={{ gap: space[4] }}>
        {mode === 'kayit' && tur === 'musteri' ? (
          <TextField label="Ad soyad" value={f.name} onChangeText={set('name')} error={errors.name} autoComplete="name" />
        ) : null}
        {isyeri ? (
          <>
            <TextField label="İşletme adı" value={f.business} onChangeText={set('business')} error={errors.business} placeholder="Örn. Yeşilırmak Kafe" />
            <View style={{ gap: space[2] }}>
              <Text variant="label">Kategori</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {categories.map((k) => (
                  <Chip key={k.id} label={k.name} selected={f.categoryId === k.id} onPress={() => set('categoryId')(k.id)} />
                ))}
              </View>
              {errors.category ? <Text variant="caption" color="danger">{errors.category}</Text> : null}
            </View>
          </>
        ) : null}
        {mode === 'kayit' ? <LocationPicker districtId={districtId} onChange={setDistrictId} error={errors.district} /> : null}
        {isyeri ? (
          <>
            <TextField label="Vergi numarası" value={f.taxNo} onChangeText={set('taxNo')} error={errors.taxNo} keyboardType="number-pad" maxLength={11} />
            <TextField label="Telefon" value={f.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" placeholder="0358 ..." />
            <BelgeAlani value={belge} onChange={setBelge} error={errors.belge} />
          </>
        ) : null}
        <TextField label="E-posta" value={f.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <TextField label="Şifre" value={f.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoComplete={mode === 'giris' ? 'current-password' : 'new-password'} />
        {mode === 'kayit' ? (
          <View style={{ gap: space[1] }}>
            <Checkbox
              checked={kvkk}
              onChange={setKvkk}
              label={
                isyeri
                  ? 'Üye iş yeri sözleşmesini ve KVKK aydınlatma metnini okudum, kabul ediyorum.'
                  : 'KVKK aydınlatma metnini okudum, kişisel verilerimin işlenmesini kabul ediyorum.'
              }
            />
            {errors.kvkk ? <Text variant="caption" color="danger">{errors.kvkk}</Text> : null}
          </View>
        ) : null}
        {isyeri ? (
          <View style={{ backgroundColor: c.goldSoft, borderRadius: radius.lg, padding: space[3] }}>
            <Text variant="bodySm" color="goldText">
              Başvurunuz vergi levhası kontrolünden sonra yönetici tarafından onaylanır. Onaya kadar panelinize girip taslak kampanya hazırlayabilirsiniz.
            </Text>
          </View>
        ) : null}
        <Button
          title={mode === 'giris' ? 'Giriş yap' : isyeri ? 'Başvuruyu gönder' : 'Kayıt ol'}
          size="lg"
          disabled={isyeri && !belge}
          onPress={mode === 'giris' ? login : register}
        />
        {mode === 'giris' ? <Button title="Şifremi unuttum" variant="text" size="sm" /> : null}
      </View>

      <View style={{ alignItems: 'center', gap: space[1] }}>
        <Text color="inkMuted">{mode === 'giris' ? 'Hesabın yok mu?' : 'Zaten üye misin?'}</Text>
        <Button
          title={mode === 'giris' ? 'Kayıt ol' : 'Giriş yap'}
          variant="text"
          onPress={() => {
            setErrors({});
            setMode(mode === 'giris' ? 'kayit' : 'giris');
          }}
        />
      </View>

      {mode === 'giris' ? (
        <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[4], gap: space[2] }}>
          <Text variant="label">Deneme hesapları</Text>
          <Button title="Deneme müşteri girişi" variant="outline" size="sm" onPress={() => deneme('musteri')} />
          <Button title="Deneme iş yeri girişi" variant="outline" size="sm" onPress={() => deneme('isyeri')} />
          <Button title="Deneme yönetici girişi" variant="outline" size="sm" onPress={() => deneme('yonetici')} />
        </View>
      ) : null}
    </Screen>
  );
}

function TurKarti({
  secili,
  baslik,
  aciklama,
  icon,
  onPress,
}: {
  secili: boolean;
  baslik: string;
  aciklama: string;
  icon: { ios: 'person.fill' | 'storefront.fill'; md: 'person' | 'storefront' };
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <PressableScale
      haptic="selection"
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: secili }}
      accessibilityLabel={`${baslik}: ${aciklama}`}
      style={{
        flex: 1,
        gap: space[2],
        padding: space[4],
        borderRadius: radius.xl,
        borderWidth: secili ? 2 : 1,
        borderColor: secili ? c.brand : c.line,
        backgroundColor: secili ? c.brandWash : c.surface,
      }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: secili ? c.brand : c.brandSoft,
        }}>
        <Icon ios={icon.ios} md={icon.md} size={20} color={secili ? c.onBrand : c.brandText} />
      </View>
      <Text variant="title3">{baslik}</Text>
      <Text variant="caption" color="inkMuted">
        {aciklama}
      </Text>
    </PressableScale>
  );
}
