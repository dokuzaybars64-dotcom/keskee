import { router, type Href } from 'expo-router';
import { Alert, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { KategoriCizimi } from '@/components/kategori-cizimi';
import { PressableScale } from '@/components/pressable-scale';
import { Section } from '@/components/screen';
import { Text } from '@/components/text';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim, useCuzdan } from '@/ekosistem/cuzdan';
import { buHafta, gorevBaslik, gorevIlerleme, haftaBitimineGun, ROZETLER, seviyeDurumu, type RozetCizimi as RozetCizimTuru } from '@/ekosistem/oyun';
import { haptics } from '@/lib/haptics';
import { radius, space, useColors } from '@/theme';

/** Seviye: büyük sıra rakamı, ad, sonraki seviyeye çubuk ve seviye atlayınca kısa not. */
export function SeviyeKarti() {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { seviyeGoruldu } = useCuzdan();
  const { userId, cuzdan } = useBenimCuzdanim();
  if (!userId || !a.oyun.acik || a.oyun.seviyeler.length === 0) return null;
  const s = seviyeDurumu(a.oyun.seviyeler, cuzdan.xp);
  const yeni = cuzdan.seviye.odullu > cuzdan.seviye.gorulen ? a.oyun.seviyeler[cuzdan.seviye.odullu] : undefined;
  const yeniHak = yeni ? a.oyun.seviyeler.slice(cuzdan.seviye.gorulen + 1, cuzdan.seviye.odullu + 1).reduce((t, x) => t + x.carkHak, 0) : 0;

  return (
    <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[3], backgroundColor: c.surfaceRaised }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <Text variant="numeral" color="brandText" style={{ fontSize: 44, lineHeight: 46, minWidth: 32 }}>
          {s.sira + 1}
        </Text>
        <View style={{ flex: 1 }}>
          <Text variant="title2">{s.seviye.ad}</Text>
          <Text variant="caption" color="inkMuted">
            Bugüne kadar {cuzdan.xp.toLocaleString('tr-TR')} {a.coin.ad} kazandın
          </Text>
        </View>
      </View>

      {s.sonraki ? (
        <>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surfaceSunken, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round(s.ilerleme * 100)}%`, height: '100%', backgroundColor: c.gold }} />
          </View>
          <Text variant="caption" color="inkMuted">
            {s.sonraki.ad} olmana {s.kalan.toLocaleString('tr-TR')} {a.coin.ad} kaldı
            {s.sonraki.carkHak > 0 ? `; seviye atlayınca çarkta +${s.sonraki.carkHak} hak` : ''}.
          </Text>
        </>
      ) : (
        <Text variant="caption" color="inkMuted">
          En üst seviyedesin. Amasya senden sorulur.
        </Text>
      )}

      {/* Merdiven: tüm seviyeler, bulunduğun kalın */}
      <Text variant="caption" color="inkMuted">
        {a.oyun.seviyeler.map((x, i) => (
          <Text key={x.ad + i} variant="caption" style={{ color: i === s.sira ? c.ink : i < s.sira ? c.inkMuted : c.inkDisabled, fontFamily: i === s.sira ? 'PlusJakartaSans_700Bold' : undefined }}>
            {i ? '  ·  ' : ''}
            {x.ad}
          </Text>
        ))}
      </Text>

      {yeni ? (
        <View style={{ backgroundColor: c.goldSoft, borderRadius: radius.md, padding: space[3], flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <Text variant="bodySm" color="goldText" style={{ flex: 1 }}>
            {yeni.ad} oldun!{yeniHak > 0 ? ` Çarkta +${yeniHak} ek hak hesabına eklendi.` : ''}
          </Text>
          <Button title={yeniHak > 0 ? 'Çarka git' : 'Tamam'} size="sm" variant="premium" onPress={() => {
            seviyeGoruldu(userId);
            if (yeniHak > 0) router.navigate('/cark' as Href);
          }} />
        </View>
      ) : null}
    </View>
  );
}

/** Bu haftanın görevleri: ilerleme ve tamamlanınca "ödülü al". */
export function HaftalikGorevler() {
  const c = useColors();
  const { ayarlar: a } = useAyarlar();
  const { gorevOdulAl } = useCuzdan();
  const { userId, cuzdan } = useBenimCuzdanim();
  const gorevler = a.oyun.gorevler.filter((g) => g.aktif && g.hedef > 0);
  if (!userId || !a.oyun.acik || gorevler.length === 0) return null;
  const h = buHafta(cuzdan.hafta);
  const gun = haftaBitimineGun();

  const al = (id: string) => {
    const r = gorevOdulAl(userId, id);
    if ('hata' in r) return Alert.alert('Alınamadı', r.hata);
    haptics.success();
  };

  return (
    <Section title="Bu haftanın görevleri" note={gun === 1 ? 'Yarın yenileniyor' : `${gun} gün kaldı`}>
      <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.surfaceRaised }}>
        {gorevler.map((g, i) => {
          const n = gorevIlerleme(g, h);
          const bitti = n >= g.hedef;
          const alindi = h.alinan.includes(g.id);
          return (
            <View key={g.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space[2] }}>
                  <Text variant="bodySm" style={{ flex: 1, textDecorationLine: alindi ? 'line-through' : 'none', color: alindi ? c.inkMuted : c.ink }}>
                    {gorevBaslik(g)}
                  </Text>
                  <Text variant="label" color={bitti ? 'success' : 'inkMuted'}>
                    {n}/{g.hedef}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 3 }}>
                  {/* Hedef küçükse adım adım çentik, büyükse tek çubuk */}
                  {g.hedef <= 7 ? (
                    Array.from({ length: g.hedef }, (_, k) => <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: k < n ? (bitti ? c.success : c.brand) : c.surfaceSunken }} />)
                  ) : (
                    <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: c.surfaceSunken, overflow: 'hidden' }}>
                      <View style={{ width: `${(n / g.hedef) * 100}%`, height: '100%', backgroundColor: bitti ? c.success : c.brand }} />
                    </View>
                  )}
                </View>
              </View>
              {alindi ? (
                <Icon ios="checkmark.circle.fill" md="check_circle" size={22} color={c.success} />
              ) : bitti ? (
                <Button title={`+${g.odul} al`} size="sm" variant="premium" onPress={() => al(g.id)} />
              ) : (
                <Text variant="label" color="goldText" style={{ minWidth: 40, textAlign: 'right' }}>
                  +{g.odul}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </Section>
  );
}

/** Rozetler: lastik damga gibi, her biri hafif eğik. Kazanılmayan soluk ve kesik çizgili. */
export function Rozetler() {
  const c = useColors();
  const { userId, cuzdan } = useBenimCuzdanim();
  if (!userId) return null;
  const egim = [-6, 4, -3, 7, -5, 3, -8, 5];
  const kazanilan = ROZETLER.filter((r) => r.deger(cuzdan.omur, cuzdan.ilceler.length) >= r.hedef).length;

  return (
    <Section title="Rozetler" note={`${kazanilan}/${ROZETLER.length}`}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space[5] }}>
        {ROZETLER.map((r, i) => {
          const deger = Math.min(r.deger(cuzdan.omur, cuzdan.ilceler.length), r.hedef);
          const var_ = deger >= r.hedef;
          return (
            <PressableScale
              key={r.id}
              haptic="light"
              accessibilityRole="button"
              accessibilityLabel={`${r.ad}: ${r.aciklama}${var_ ? ', kazanıldı' : `, ${deger}/${r.hedef}`}`}
              onPress={() => Alert.alert(r.ad, `${r.aciklama}.\n\n${var_ ? 'Bu rozeti kazandın.' : `Şu an ${deger}/${r.hedef}.`}`)}
              style={{ width: '25%', alignItems: 'center', gap: space[1] }}>
              <View style={{ transform: [{ rotate: `${var_ ? egim[i % egim.length] : 0}deg` }] }}>
                <Damga cizim={r.cizim} renk={var_ ? c.brandText : c.inkDisabled} kazanildi={var_} />
              </View>
              <Text variant="label" numberOfLines={1} style={{ color: var_ ? c.ink : c.inkMuted }}>
                {r.ad}
              </Text>
              <Text variant="caption" color="inkMuted">
                {var_ ? 'Kazandın' : `${deger}/${r.hedef}`}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </Section>
  );
}

const OZEL_CIZIM: Partial<Record<RozetCizimTuru, string>> = {
  // Harita iğnesi
  ilce: 'M24 40 C24 40 13 29 13 21 A11 11 0 1 1 35 21 C35 29 24 40 24 40 Z M24 25 A4 4 0 1 0 24 17 A4 4 0 1 0 24 25 Z',
  // Yedi çentik: dördü üstü çizili, üçü yanında
  seri: 'M9 15 V33 M14 15 V33 M19 15 V33 M24 15 V33 M6 30 L27 18 M32 15 V33 M37 15 V33 M42 15 V33',
  // Tepside iki çay bardağı
  davet: 'M9 13 C9 19 12 21 12 25 C12 29 9 31 9 36 H19 C19 31 16 29 16 25 C16 21 19 19 19 13 Z M29 13 C29 19 32 21 32 25 C32 29 29 31 29 36 H39 C39 31 36 29 36 25 C36 21 39 19 39 13 Z M5 40 H43',
  // Kalem ve yazı izi
  yorum: 'M33 8 L39 14 L18 35 L10 37 L12 29 Z M29 12 L35 18 M8 43 C14 40 20 44 26 41 C30 39 34 42 40 41',
};

/** Damga: çift halka ve ortada elle çizilmiş simge. */
function Damga({ cizim, renk, kazanildi }: { cizim: RozetCizimTuru; renk: string; kazanildi: boolean }) {
  const ozel = OZEL_CIZIM[cizim];
  return (
    <View style={{ width: 68, height: 68, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={68} height={68} viewBox="0 0 68 68" style={{ position: 'absolute' }}>
        <Circle cx={34} cy={34} r={32} stroke={renk} strokeWidth={kazanildi ? 2 : 1.2} fill="none" strokeDasharray={kazanildi ? undefined : '3 4'} />
        {kazanildi ? <Circle cx={34} cy={34} r={27.5} stroke={renk} strokeWidth={0.8} fill="none" /> : null}
      </Svg>
      {ozel ? (
        <Svg width={34} height={34} viewBox="0 0 48 48">
          <Path d={ozel} stroke={renk} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : (
        <KategoriCizimi categoryId={cizim} size={34} color={renk} />
      )}
    </View>
  );
}
