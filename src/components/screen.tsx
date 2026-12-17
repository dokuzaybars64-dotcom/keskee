import { useContext, type ReactNode } from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MAX_WIDTH, space, useColors } from '@/theme';
import { Icon } from './icon';
import { PressableScale, type PressableScaleProps } from './pressable-scale';
import { Text } from './text';

export function Screen({ children, scroll = true, contentStyle }: { children: ReactNode; scroll?: boolean; contentStyle?: ViewStyle }) {
  const c = useColors();
  // Alt menülü ekranlarda alt boşluğu sekme çubuğu zaten bırakıyor; çift boşluk olmasın.
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  const inner = (
    <View style={[{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: space[4], gap: space[6] }, contentStyle]}>
      {children}
    </View>
  );
  return (
    <SafeAreaView edges={inTabs ? ['left', 'right'] : ['bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: c.surface }}>
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: space[10] }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentInsetAdjustmentBehavior="automatic"
          automaticallyAdjustKeyboardInsets>
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

/**
 * Bölüm: başlık, isteğe bağlı kısa not (ör. "4 kampanya") ve sağda eylem (ör. Tümünü gör).
 * Büyük harfli kırmızı üst etiket (overline) artık çizilmiyor, şablon gibi duruyordu: verilirse
 * cümle düzenine çevrilip başlığın yanında soluk not olarak görünür.
 */
export function Section({ title, overline, note, action, children }: { title: string; overline?: string; note?: string; action?: ReactNode; children: ReactNode }) {
  const side = note ?? (overline ? cumleDuzeni(overline) : undefined);
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space[3] }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: space[2], flexWrap: 'wrap' }}>
          <Text variant="title2">{title}</Text>
          {side ? (
            <Text variant="bodySm" color="inkMuted">
              {side}
            </Text>
          ) : null}
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}

const cumleDuzeni = (s: string) => {
  const k = s.toLocaleLowerCase('tr');
  return k.charAt(0).toLocaleUpperCase('tr') + k.slice(1);
};

/** "Tümünü gör" gibi bölüm eylemi: metin ve sağ ok simgesi. Link asChild içinde kullanılabilir. */
export function SectionAction({ label, onPress, ...rest }: { label: string; onPress?: () => void } & Omit<PressableScaleProps, 'children'>) {
  const c = useColors();
  return (
    <PressableScale accessibilityRole="link" hitSlop={8} onPress={onPress} {...rest} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: space[1] }}>
      <Text variant="label" color="brandText">
        {label}
      </Text>
      <Icon ios="chevron.right" md="chevron_right" size={14} color={c.brandText} weight="semibold" />
    </PressableScale>
  );
}
