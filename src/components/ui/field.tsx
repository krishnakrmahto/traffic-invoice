import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type FieldProps = TextInputProps & {
  label: string;
  hint?: string;
  unit?: string;
  /** Puts the label and a short value on one line. */
  inline?: boolean;
};

export function Field({ label, hint, unit, inline = false, style, onFocus, onBlur, ...rest }: FieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <View style={inline ? styles.inline : styles.stacked}>
        <ThemedText type="smallBold" style={inline ? styles.inlineLabel : undefined}>
          {label}
        </ThemedText>
        <View
          style={[
            styles.box,
            inline && styles.inlineBox,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: focused ? theme.text : theme.field,
            },
          ]}>
          <TextInput
            accessibilityLabel={unit ? `${label}, ${unit}` : label}
            placeholderTextColor={theme.textSecondary}
            selectionColor={theme.text}
            style={[styles.input, inline && styles.inlineInput, { color: theme.text }, style]}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            {...rest}
          />
          {unit ? (
            <ThemedText type="small" themeColor="textSecondary">
              {unit}
            </ThemedText>
          ) : null}
        </View>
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
  stacked: {
    gap: 6,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  inlineLabel: {
    flex: 1,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MinTouchTarget + 6,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  inlineBox: {
    width: 148,
    minHeight: MinTouchTarget,
  },
  input: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    fontFamily: Fonts.sansBold,
    fontSize: 19,
    paddingVertical: 0,
    outlineWidth: 0,
  },
  inlineInput: {
    fontSize: 17,
    textAlign: 'right',
  },
});
