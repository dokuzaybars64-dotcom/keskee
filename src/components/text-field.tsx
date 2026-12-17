import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { radius, space, typography, useColors } from '@/theme';
import { Text } from './text';

export function TextField({ label, error, ...rest }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        {...rest}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={c.inkDisabled}
        style={[
          typography.body,
          {
            color: c.ink,
            height: 48,
            paddingHorizontal: space[4],
            borderRadius: radius.md,
            borderWidth: focused ? 2 : 1,
            borderColor: error ? c.danger : focused ? c.focus : c.line,
            backgroundColor: c.surfaceRaised,
          },
        ]}
      />
      {error ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
