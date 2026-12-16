import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { categories, districts } from '@/data';
import { useAuth } from '@/lib/auth';
import { isEmail } from '@/lib/validate';
import { radius, space, useColors } from '@/theme';

/**
 * Üye iş yeri girişi ve yeni iş yeri başvurusu. Başvurular yönetici onayından geçer.
 * `embedded`: İş yeri sekmesinin içinde gösterilir; girişten sonra sayfa değiştirmez (sekme panele döner).
 */
export function BusinessLogin({ embedded = false }: { embedded?: boolean }) {
  const c = useColors();
  const { signIn } = useAuth();
  const [mode, setMode] = useState<'giris' | 'basvuru' | 'gonderildi'>('giris');
  const [f, setF] = useState({ email: '', password: '', business: '', taxNo: '', phone: '', districtId: '', categoryId: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const login = () => {
    const e: Record<string, string> = {};
    if (!isEmail(f.email)) e.email = 'Geçerli bir e-posta adresi yazın.';
    if (f.password.length < 6) e.password = 'Şifre en az 6 karakter olmalı.';
    setErrors(e);
    if (Object.keys(e).length) return;
    signIn(f.email, 'isyeri');
    if (!embedded) router.replace('/isyeri/panel');
  };

  const apply = () => {
    const e: Record<string, string> = {};
    if (!f.business.trim()) e.business = 'İşletme adını yazın.';
    if (!/^\d{10,11}$/.test(f.taxNo)) e.taxNo = 'Vergi numarası 10, TC kimlik numarası 11 hanedir.';
    if (!/^0?\d{10}$/.test(f.phone.replace(/\s/g, ''))) e.phone = 'Telefonu 0 ile başlayarak 11 hane yazın.';
    if (!f.districtId) e.district = 'İlçe seçin.';
    if (!f.categoryId) e.category = 'Kategori seçin.';
    if (!isEmail(f.email)) e.email = 'Geçerli bir e-posta adresi yazın.';
    if (f.password.length < 6) e.password = 'Şifre en az 6 karakter olmalı.';
    if (!agree) e.agree = 'Üye iş yeri sözleşmesini ve KVKK metnini onaylayın.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setMode('gonderildi');
  };

  if (mode === 'gonderildi') {
    return (
      <Screen>
        <View style={{ backgroundColor: c.successSoft, borderRadius: radius.xl, padding: space[6], gap: space[3] }}>
          <Text variant="title2" color="success">Başvurunuz alındı</Text>
          <Text>{f.business} için başvurunuz incelemeye alındı. Onaylandığında {f.email} adresine e-posta gönderilecek.</Text>
        </View>
        <Button title="Ana sayfaya dön" onPress={() => router.replace('/' as Href)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: space[2] }}>
        <Text variant="title1" color="brandInk">{mode === 'giris' ? 'Üye iş yeri girişi' : 'Üye iş yeri ol'}</Text>
        <Text color="inkMuted">
          {mode === 'giris' ? 'İşletme profilinizi ve kampanyalarınızı yönetin.' : 'Başvurunuz onaylanınca kampanya yayınlamaya başlayabilirsiniz.'}
        </Text>
      </View>

      <View style={{ gap: space[4] }}>
        {mode === 'basvuru' ? (
          <>
            <TextField label="İşletme adı" value={f.business} onChangeText={set('business')} error={errors.business} />
            <View style={{ gap: space[2] }}>
              <Text variant="label">İlçe</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
                {districts.map((d) => <Chip key={d.id} label={d.name} selected={f.districtId === d.id} onPress={() => set('districtId')(d.id)} />)}
              </ScrollView>
              {errors.district ? <Text variant="caption" color="danger">{errors.district}</Text> : null}
            </View>
            <View style={{ gap: space[2] }}>
              <Text variant="label">Kategori</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {categories.map((k) => <Chip key={k.id} label={k.name} selected={f.categoryId === k.id} onPress={() => set('categoryId')(k.id)} />)}
              </View>
              {errors.category ? <Text variant="caption" color="danger">{errors.category}</Text> : null}
            </View>
            <TextField label="Vergi numarası" value={f.taxNo} onChangeText={set('taxNo')} error={errors.taxNo} keyboardType="number-pad" maxLength={11} />
            <TextField label="Telefon" value={f.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" placeholder="0358 ..." />
          </>
        ) : null}
        <TextField label="E-posta" value={f.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <TextField label="Şifre" value={f.password} onChangeText={set('password')} error={errors.password} secureTextEntry />
        {mode === 'basvuru' ? (
          <View style={{ gap: space[1] }}>
            <Checkbox checked={agree} onChange={setAgree} label="Üye iş yeri sözleşmesini ve KVKK aydınlatma metnini okudum, kabul ediyorum." />
            {errors.agree ? <Text variant="caption" color="danger">{errors.agree}</Text> : null}
          </View>
        ) : null}
        <Button title={mode === 'giris' ? 'Giriş yap' : 'Başvuruyu gönder'} size="lg" onPress={mode === 'giris' ? login : apply} />
        {mode === 'giris' ? (
          <Button
            title="Deneme iş yeri girişi"
            variant="outline"
            onPress={() => {
              signIn('isyeri@ornek.com', 'isyeri');
              if (!embedded) router.replace('/isyeri/panel');
            }}
          />
        ) : null}
      </View>

      <View style={{ alignItems: 'center', gap: space[1] }}>
        <Text color="inkMuted">{mode === 'giris' ? 'Henüz üye değil misiniz?' : 'Zaten üye misiniz?'}</Text>
        <Button
          title={mode === 'giris' ? 'Üye iş yeri başvurusu' : 'Giriş yap'}
          variant="text"
          onPress={() => {
            setErrors({});
            setMode(mode === 'giris' ? 'basvuru' : 'giris');
          }}
        />
      </View>
    </Screen>
  );
}
