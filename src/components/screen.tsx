import { useContext, type ReactNode } from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { BottomTabBarHeightContext } from 'expo-router/tabs';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MAX_WIDTH, space, useColors } from '@/theme';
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

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="title2">{title}</Text>
        {action}
      </View>
      {children}
    </View>
  );
}
