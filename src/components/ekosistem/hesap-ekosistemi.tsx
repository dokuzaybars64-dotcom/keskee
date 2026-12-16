import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Section } from '@/components/screen';
import { Text } from '@/components/text';
import { formatDate } from '@/data';
import { formatYuzde, tl } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim } from '@/ekosistem/cuzdan';
import { radius, space, useColors } from '@/theme';
import { CoinKarti } from './coin';
import { GezinmeSatiri } from './plan';

/** Hesabım: coin bakiyesi, keskee Plus durumu, son hareketler ve kazanma yolları. */
export function HesapEkosistemi() {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { cuzdan, plus } = useBenimCuzdanim();
  const [tumu, setTumu] = useState(false);
  const k = a.kazanim;
  const hareketler = tumu ? cuzdan.hareketler : cuzdan.hareketler.slice(0, 5);
  const yollar: [string, number | string][] = [
    ['Kayıt', k.kayit],
    [`Kampanya kullanımı (günde ${k.kampanyaGunluk}, aynı işyeri ${k.kampanyaAyniIsyeriGunluk})`, k.kampanya],
    ['Yorum', k.yorum],
    [`Arkadaş daveti (ikinize de, ayda ${k.davetAylik})`, k.davetEden],
    ['Haftalık seri', k.haftalikSeri],
    ['Yeni ilçe keşfi', k.yeniIlce],
  ];

  return (
    <>
      <CoinKarti />
      <GezinmeSatiri
        altin
        baslik={plus ? 'keskee Plus üyesisin' : 'keskee Plus'}
        alt={plus && cuzdan.plus ? `${formatDate(cuzdan.plus.bitis)} tarihine kadar` : `Ayda ${tl(a.fiyat.plusAylik)}: günde ${a.cark.plusGunluk} çark hakkı, ${formatYuzde(k.plusCarpan)}x ${a.coin.ad}`}
        href="/plus"
      />
      <Section title={`${a.coin.ad} hareketleri`}>
        {cuzdan.hareketler.length === 0 ? (
          <Text color="inkMuted">Henüz hareket yok. Çarkı çevir ya da bir kampanya kullan.</Text>
        ) : (
          <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
            {hareketler.map((h, i) => (
              <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="bodySm">{h.aciklama}</Text>
                  <Text variant="caption" color="inkMuted">
                    {formatDate(h.tarih.slice(0, 10))}
                  </Text>
                </View>
                <Text variant="label" color={h.miktar >= 0 ? 'success' : 'danger'}>
                  {h.miktar >= 0 ? '+' : ''}
                  {h.miktar}
                </Text>
              </View>
            ))}
          </View>
        )}
        {cuzdan.hareketler.length > 5 ? <Button title={tumu ? 'Daha az göster' : 'Tümünü göster'} variant="text" size="sm" onPress={() => setTumu((x) => !x)} /> : null}
      </Section>
      <Section title={`Nasıl ${a.coin.ad} kazanırım?`}>
        <View style={{ gap: space[2] }}>
          {yollar.map(([ad, n]) => (
            <View key={ad} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space[3] }}>
              <Text variant="bodySm" color="inkMuted" style={{ flex: 1 }}>
                {ad}
              </Text>
              <Text variant="label">+{n}</Text>
            </View>
          ))}
          <Text variant="caption" color="inkMuted">
            Plus üyeleri tüm kazanımlarda {formatYuzde(k.plusCarpan)} kat kazanır ve her ay +{k.plusAylikHediye} hediye alır.
          </Text>
        </View>
      </Section>
    </>
  );
}
