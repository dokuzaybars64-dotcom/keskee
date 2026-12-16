import type { AndroidSymbol } from 'expo-symbols';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { motion, space, useColors } from '@/theme';
import { Button } from './button';
import { Icon, type SFSymbol } from './icon';
import { Text } from './text';

/** Boş ekran: ortada yumuşak zeminli simge, başlık, açıklama ve isteğe bağlı buton. */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: { ios: SFSymbol; md: AndroidSymbol };
  title: string;
  description?: string;
  action?: { title: string; onPress: () => void };
}) {
  const c = useColors();
  return (
    <Animated.View entering={FadeIn.duration(motion.duration.slow)} style={{ alignItems: 'center', paddingVertical: space[10], paddingHorizontal: space[6], gap: space[3] }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: c.brandWash, borderWidth: 1, borderColor: c.brandSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space[2] }}>
        <Icon ios={icon.ios} md={icon.md} size={30} color={c.brandText} />
      </View>
      <Text variant="title3" style={{ textAlign: 'center' }}>
        {title}
      </Text>
      {description ? (
        <Text color="inkMuted" style={{ textAlign: 'center', maxWidth: 320 }}>
          {description}
        </Text>
      ) : null}
      {action ? <Button title={action.title} onPress={action.onPress} style={{ marginTop: space[2], minWidth: 180 }} /> : null}
    </Animated.View>
  );
}
