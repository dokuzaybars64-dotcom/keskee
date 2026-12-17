import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { IsletmeSecici } from '@/components/ekosistem/keepara';
import { Anahtar, Kutu, SayiAlani } from '@/components/ekosistem/form';
import { Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { getBusiness, listBusinesses } from '@/data';
import type { MagazaUrunu } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme';

/** Yönetici: coin ile alınan işyeri ödülleri. Her değişiklik alan bırakılınca kaydedilir. */
export default function MagazaAyarlari() {
  const { user } = useAuth();
  const { ayarlar: a, guncelle } = useAyarlar();
  const [acik, setAcik] = useState<string | null>(null);
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;

  const degistir = (id: string, p: Partial<MagazaUrunu>) => guncelle((s) => ({ ...s, magaza: s.magaza.map((u) => (u.id === id ? { ...u, ...p } : u)) }));

  const ekle = () => {
    const ilk = listBusinesses().find((b) => b.ownerId);
    const u: MagazaUrunu = { id: `m-${Date.now()}`, ad: 'Yeni ödül', businessId: ilk?.id ?? '', bedel: 100, stok: 10, gecerlilikGun: 14, aktif: false };
    guncelle((s) => ({ ...s, magaza: [...s.magaza, u] }));
    setAcik(u.id);
    haptics.light();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: `${a.coin.ad} mağazası` }} />
      <Text color="inkMuted">
        Kullanıcılar {a.coin.ad} harcayarak bu ödülleri alır; ödül “Ödüllerim”e kupon olarak düşer ve mekanda kodla kullanılır. Yeni ödül kapalı başlar; hazır olunca açın.
      </Text>
      {a.magaza.map((u) => (
        <UrunKutusu key={u.id} u={u} acik={acik === u.id} ac={() => setAcik(acik === u.id ? null : u.id)} degistir={(p) => degistir(u.id, p)} />
      ))}
      <Button title="Yeni ödül ekle" variant="secondary" icon={{ ios: 'plus', md: 'add' }} onPress={ekle} />
    </Screen>
  );
}

function UrunKutusu({ u, acik, ac, degistir }: { u: MagazaUrunu; acik: boolean; ac: () => void; degistir: (p: Partial<MagazaUrunu>) => void }) {
  const { ayarlar: a, guncelle } = useAyarlar();
  const [ad, setAd] = useState(u.ad);
  const b = getBusiness(u.businessId);
  return (
    <Kutu>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title3">{u.ad}</Text>
          <Text variant="caption" color="inkMuted">
            {[b?.name ?? 'İşletme seçilmedi', `${u.bedel} ${a.coin.ad}`, u.stok == null ? 'Sınırsız' : `Stok ${u.stok}`].join(' · ')}
          </Text>
        </View>
        <Badge label={u.aktif ? 'Açık' : 'Kapalı'} tone={u.aktif ? 'success' : 'neutral'} />
      </View>
      <Anahtar etiket="Mağazada göster" deger={u.aktif} onChange={(v) => degistir({ aktif: v && !!u.businessId })} />
      <Button title={acik ? 'Düzenlemeyi kapat' : 'Düzenle'} variant="text" size="sm" onPress={ac} />
      {acik ? (
        <View style={{ gap: space[4] }}>
          <TextField label="Ödülün adı" value={ad} onChangeText={setAd} onBlur={() => ad.trim() && degistir({ ad: ad.trim() })} error={ad.trim() ? undefined : 'Ad boş olamaz.'} />
          <SayiAlani etiket="Fiyatı" birim={a.coin.ad} tamSayi min={1} deger={u.bedel} onCommit={(n) => n != null && degistir({ bedel: n })} />
          <SayiAlani etiket="Stok (boş = sınırsız)" tamSayi bosOlabilir deger={u.stok} onCommit={(n) => degistir({ stok: n })} />
          <SayiAlani etiket="Kupon geçerliliği" birim="gün" tamSayi min={1} max={365} deger={u.gecerlilikGun} onCommit={(n) => n != null && degistir({ gecerlilikGun: n })} />
          <View style={{ gap: space[2] }}>
            <Text variant="label">Ödülün verileceği işletme</Text>
            <IsletmeSecici deger={u.businessId} onChange={(id) => degistir({ businessId: id })} yalnizcaUyeler />
          </View>
          <Button
            title="Ödülü sil"
            variant="text"
            size="sm"
            onPress={() =>
              Alert.alert('Ödülü sil', `“${u.ad}” mağazadan kaldırılsın mı? Daha önce alınan kuponlar geçerli kalır.`, [
                { text: 'Vazgeç', style: 'cancel' },
                { text: 'Sil', style: 'destructive', onPress: () => guncelle((s) => ({ ...s, magaza: s.magaza.filter((x) => x.id !== u.id) })) },
              ])
            }
          />
        </View>
      ) : null}
    </Kutu>
  );
}
