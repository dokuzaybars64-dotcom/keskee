import { useState, type ReactNode } from 'react';
import { Switch, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Text } from '@/components/text';
import { TextField } from '@/components/text-field';
import { sayiOku, sayiYaz } from '@/ekosistem/ayarlar';
import { radius, space, useColors } from '@/theme';

/** Yönetici formlarında kenarlıklı grup kutusu. */
export function Kutu({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, padding: space[4], gap: space[4], backgroundColor: c.surfaceRaised }}>{children}</View>;
}

/** Açık / kapalı anahtarı ve açıklaması. */
export function Anahtar({ etiket, aciklama, deger, onChange }: { etiket: string; aciklama?: string; deger: boolean; onChange: (v: boolean) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label">{etiket}</Text>
        {aciklama ? (
          <Text variant="caption" color="inkMuted">
            {aciklama}
          </Text>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={etiket}
        value={deger}
        onValueChange={onChange}
        trackColor={{ true: c.brand, false: c.lineStrong }}
        thumbColor={c.surface}
        ios_backgroundColor={c.lineStrong}
      />
    </View>
  );
}

/** Seçeneklerden birini seçtiren çip grubu. */
export function SecimGrubu<T extends string>({ etiket, secenekler, deger, onChange }: { etiket?: string; secenekler: { id: T; ad: string }[]; deger: T; onChange: (v: T) => void }) {
  return (
    <View style={{ gap: space[2] }}>
      {etiket ? <Text variant="label">{etiket}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {secenekler.map((s) => (
          <Chip key={s.id} label={s.ad} selected={deger === s.id} onPress={() => onChange(s.id)} />
        ))}
      </View>
    </View>
  );
}

/**
 * Sayı alanı: Türkçe ondalık ("49,99") kabul eder. Yazarken metni tutar; alan bırakılınca
 * geçerli sayıyı `onCommit` ile bildirir. `bosOlabilir` ise boş bırakmak null demektir.
 */
export function SayiAlani({
  etiket,
  deger,
  onCommit,
  birim,
  min = 0,
  max,
  tamSayi,
  bosOlabilir,
  placeholder,
}: {
  etiket: string;
  deger: number | null | undefined;
  onCommit: (n: number | null) => void;
  birim?: string;
  min?: number;
  max?: number;
  tamSayi?: boolean;
  bosOlabilir?: boolean;
  placeholder?: string;
}) {
  const [metin, setMetin] = useState(sayiYaz(deger));
  const [hata, setHata] = useState<string | undefined>();

  // Dışarıdan değer değişirse (ör. varsayılana dön) alanı güncelle.
  const [onceki, setOnceki] = useState(deger);
  if (deger !== onceki) {
    setOnceki(deger);
    setMetin(sayiYaz(deger));
    setHata(undefined);
  }

  const bitir = () => {
    if (metin.trim() === '' && bosOlabilir) {
      setHata(undefined);
      return onCommit(null);
    }
    const n = sayiOku(metin);
    let h: string | undefined;
    if (Number.isNaN(n)) h = 'Sayı yazın.';
    else if (tamSayi && !Number.isInteger(n)) h = 'Tam sayı olmalı.';
    else if (n < min) h = `En az ${sayiYaz(min)} olmalı.`;
    else if (max != null && n > max) h = `En fazla ${sayiYaz(max)} olmalı.`;
    setHata(h);
    if (!h) onCommit(n);
  };

  return (
    <TextField
      label={birim ? `${etiket} (${birim})` : etiket}
      value={metin}
      onChangeText={setMetin}
      onBlur={bitir}
      onSubmitEditing={bitir}
      keyboardType={tamSayi ? 'number-pad' : 'decimal-pad'}
      returnKeyType="done"
      placeholder={placeholder}
      error={hata}
    />
  );
}

/** Solda etiket, sağda değer satırı. */
export function Satir({ k, v }: { k: string; v: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space[3] }}>
      <Text variant="bodySm" color="inkMuted">
        {k}
      </Text>
      {typeof v === 'string' || typeof v === 'number' ? (
        <Text variant="bodySm" style={{ flexShrink: 1, textAlign: 'right' }}>
          {v}
        </Text>
      ) : (
        v
      )}
    </View>
  );
}
