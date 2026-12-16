import { View } from 'react-native';

import { radius, space, useColors } from '@/theme';
import { Text } from './text';

type Tone = 'brand' | 'gold' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function Badge({ label, tone = 'brand' }: { label: string; tone?: Tone }) {
  const c = useColors();
  const map: Record<Tone, { bg: string; fg: string }> = {
    brand: { bg: c.brandSoft, fg: c.brandText },
    gold: { bg: c.gold, fg: c.onGold },
    success: { bg: c.successSoft, fg: c.success },
    warning: { bg: c.warningSoft, fg: c.warning },
    danger: { bg: c.dangerSoft, fg: c.danger },
    info: { bg: c.infoSoft, fg: c.info },
    neutral: { bg: c.surfaceSunken, fg: c.inkMuted },
  };
  const t = map[tone];
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: t.bg, borderRadius: radius.sm, paddingHorizontal: space[2], paddingVertical: 2 }}>
      <Text variant="caption" style={{ color: t.fg }}>
        {label}
      </Text>
    </View>
  );
}
