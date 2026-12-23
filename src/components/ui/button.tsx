import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Road, MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'meter';
  /** For buttons on the dark road background. */
  inverted?: boolean;
};

export function Button({ label, variant = 'primary', inverted = false, disabled, style, ...rest }: ButtonProps) {
  const theme = useTheme();
  const plain = inverted ? Road.white : theme.text;
  const look = {
    primary: { backgroundColor: theme.action, borderColor: theme.action, color: theme.onAction },
    meter: { backgroundColor: Road.yellow, borderColor: Road.yellow, color: Road.ink },
    secondary: { backgroundColor: 'transparent', borderColor: plain, color: plain },
    danger: { backgroundColor: 'transparent', borderColor: theme.stamp, color: theme.stamp },
    ghost: { backgroundColor: 'transparent', borderColor: 'transparent', color: plain },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      style={(state) => [
        styles.button,
        {
          backgroundColor: look.backgroundColor,
          borderColor: look.borderColor,
          opacity: disabled ? 0.45 : state.pressed ? 0.75 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      <ThemedText type="bold" style={[styles.label, { color: look.color }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MinTouchTarget + 8,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  label: {
    fontSize: 18,
    textAlign: 'center',
  },
});
