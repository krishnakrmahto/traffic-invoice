import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: string;
};

export function Segmented<T extends string>({ label, options, value, onChange, hint }: SegmentedProps<T>) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.track, { backgroundColor: theme.backgroundElement, borderColor: theme.rule }]}>
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option.id)}
              style={({ pressed }) => [
                styles.segment,
                selected && { backgroundColor: theme.action },
                pressed && !selected && { backgroundColor: theme.backgroundSelected },
              ]}>
              <ThemedText
                type="smallBold"
                numberOfLines={1}
                style={{ color: selected ? theme.onAction : theme.text }}>
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      {hint ? (
        <ThemedText type="small" themeColor="textSecondary">
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  track: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    minHeight: MinTouchTarget - 2,
    borderRadius: Radius.md - 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
