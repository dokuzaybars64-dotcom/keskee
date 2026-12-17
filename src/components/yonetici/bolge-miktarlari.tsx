import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { Kutu, SayiAlani } from '@/components/ekosistem/form';
import { Text } from '@/components/text';
import { bolgeKazanimi, bolgeselKazanimlar, kazanimKaynagi, ozelMiktarSayisi, type BolgeselKazanim } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { space } from '@/theme';

/**
 * Bir il ya da ilçenin KeePara miktarları. Alan her zaman bu bölgede geçerli değeri gösterir;
 * üst bölgeden (Türkiye → il) farklı bir sayı yazılınca bu bölgeye özel olur, aynısı yazılınca
 * ya da "Üst ayara dön"e basılınca özel değer silinir.
 */
export function BolgeMiktarlari({ ilId, ilceId, ad }: { ilId: string; ilceId?: string; ad: string }) {
  const { ayarlar: a, guncelle } = useAyarlar();
  const bolgeId = ilceId ?? ilId;
  const gecerli = bolgeKazanimi(a, ilId, ilceId);
  // Üst bölge: ilçe için il, il için Türkiye geneli.
  const ust = ilceId ? bolgeKazanimi(a, ilId) : a.kazanim;
  const ustAdi = ilceId ? 'il ayarı' : 'Türkiye geneli';
  const ustten = ilceId ? 'il ayarından' : 'Türkiye genelinden';
  const ozel = ozelMiktarSayisi(a, bolgeId);

  const yaz = (k: BolgeselKazanim, n: number | null) =>
    guncelle((s) => {
      const eski = s.bolgeler[bolgeId]?.kazanim ?? {};
      const { [k]: _, ...kalan } = eski;
      const kazanim = n == null || n === ust[k] ? kalan : { ...eski, [k]: n };
      const bolgeler = { ...s.bolgeler };
      if (Object.keys(kazanim).length) bolgeler[bolgeId] = { kazanim };
      else delete bolgeler[bolgeId];
      return { ...s, bolgeler };
    });

  const hepsiniSil = () =>
    Alert.alert('Üst ayara dön', `${ad} için yazılan ${ozel} özel miktar silinsin mi? Bölge yeniden ${ustAdi} miktarlarını kullanır.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () =>
          guncelle((s) => {
            const bolgeler = { ...s.bolgeler };
            delete bolgeler[bolgeId];
            return { ...s, bolgeler };
          }),
      },
    ]);

  return (
    <Kutu>
      <Text variant="caption" color="inkMuted">
        {ozel > 0 ? `${ozel} miktar bu bölgeye özel; diğerleri ${ustten} geliyor.` : `Şu an tüm miktarlar ${ustten} geliyor. Değiştirdiğiniz miktar yalnızca ${ad} için geçerli olur.`}
      </Text>
      {bolgeselKazanimlar.map(({ k, ad: etiket }) => {
        const kaynak = kazanimKaynagi(a, k, ilId, ilceId);
        const buBolgede = kaynak === (ilceId ? 'ilce' : 'il');
        const nereden = buBolgede ? 'bu bölgeye özel' : kaynak === 'il' ? 'il ayarı' : 'Türkiye geneli';
        return (
          <View key={k} style={{ gap: space[1] }}>
            <SayiAlani etiket={`${etiket} · ${nereden}`} birim={a.coin.ad} tamSayi deger={gecerli[k]} onCommit={(n) => yaz(k, n)} />
            {buBolgede ? (
              <Button title={`Üst ayara dön (${ust[k]})`} variant="text" size="sm" style={{ alignSelf: 'flex-start' }} onPress={() => yaz(k, null)} />
            ) : null}
          </View>
        );
      })}
      {ozel > 0 ? <Button title="Tüm özel miktarları sil" variant="outline" size="sm" onPress={hepsiniSil} /> : null}
    </Kutu>
  );
}
