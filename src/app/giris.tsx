import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { LocationPicker } from '@/components/location-picker';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { useAuth } from '@/lib/auth';
import { isEmail } from '@/lib/validate';
import { radius, space, useColors } from '@/theme';

/** Müşteri girişi ve kayıt. */
export default function CustomerLogin() {
  const c = useColors();
  const { signIn } = useAuth();
  const [mode, setMode] = useState<'giris' | 'kayit'>('giris');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kvkk, setKvkk] = useState(false);
  const [districtId, setDistrictId] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (mode === 'kayit' && !name.trim()) e.name = 'Adınızı yazın.';
    if (!isEmail(email)) e.email = 'Geçerli bir e-posta adresi yazın.';
    if (password.length < 6) e.password = 'Şifre en az 6 karakter olmalı.';
    if (mode === 'kayit' && !districtId) e.district = 'İlçenizi seçin.';
    if (mode === 'kayit' && !kvkk) e.kvkk = 'Devam etmek için aydınlatma metnini onaylayın.';
    setErrors(e);
    if (Object.keys(e).length) return;
    signIn(email, 'musteri', mode === 'kayit' ? districtId : undefined);
    router.replace((mode === 'kayit' ? '/' : '/hesabim') as Href);
  };

  return (
    <Screen>
      <View style={{ gap: space[2] }}>
        <Text variant="title1" color="brandInk">
          {mode === 'giris' ? 'Tekrar hoş geldin' : 'Hesap oluştur'}
        </Text>
        <Text color="inkMuted">Favori mekanlarını kaydet, kampanyaları kaçırma.</Text>
      </View>

      <View style={{ gap: space[4] }}>
        {mode === 'kayit' ? <TextField label="Ad soyad" value={name} onChangeText={setName} error={errors.name} autoComplete="name" /> : null}
        <TextField label="E-posta" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <TextField label="Şifre" value={password} onChangeText={setPassword} error={errors.password} secureTextEntry autoComplete={mode === 'giris' ? 'current-password' : 'new-password'} />
        {mode === 'kayit' ? <LocationPicker districtId={districtId} onChange={setDistrictId} error={errors.district} /> : null}
        {mode === 'kayit' ? (
          <View style={{ gap: space[1] }}>
            <Checkbox checked={kvkk} onChange={setKvkk} label="KVKK aydınlatma metnini okudum, kişisel verilerimin işlenmesini kabul ediyorum." />
            {errors.kvkk ? <Text variant="caption" color="danger">{errors.kvkk}</Text> : null}
          </View>
        ) : null}
        <Button title={mode === 'giris' ? 'Giriş yap' : 'Kayıt ol'} size="lg" onPress={submit} />
        {mode === 'giris' ? <Button title="Şifremi unuttum" variant="text" size="sm" /> : null}
        {mode === 'giris' ? (
          <Button
            title="Deneme müşteri girişi"
            variant="outline"
            onPress={() => {
              signIn('deneme@ornek.com', 'musteri');
              router.replace('/hesabim');
            }}
          />
        ) : null}
      </View>

      <View style={{ alignItems: 'center', gap: space[1] }}>
        <Text color="inkMuted">{mode === 'giris' ? 'Hesabın yok mu?' : 'Zaten üye misin?'}</Text>
        <Button title={mode === 'giris' ? 'Kayıt ol' : 'Giriş yap'} variant="text" onPress={() => setMode(mode === 'giris' ? 'kayit' : 'giris')} />
      </View>

      <View style={{ backgroundColor: c.surfaceSunken, borderRadius: radius.lg, padding: space[4], gap: space[2] }}>
        <Text variant="label">İşletme sahibi misin?</Text>
        <Button title="Üye iş yeri girişi" variant="secondary" size="sm" onPress={() => router.replace('/isyeri/giris')} />
      </View>
    </Screen>
  );
}
