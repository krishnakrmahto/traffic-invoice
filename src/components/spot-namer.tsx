import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Copy } from '@/constants/copy';
import { MinTouchTarget, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatClock, formatStuck } from '@/lib/format';
import type { Stop } from '@/lib/types';

const MAX_NAME_LENGTH = 40;

type SpotNamerProps = {
  stop: Stop;
  suggestions: string[];
  onName: (name: string) => void;
};

/** One tap for a place nearby, or type it. Asked once per place, and only after the ride. */
export function SpotNamer({ stop, suggestions, onName }: SpotNamerProps) {
  const theme = useTheme();
  const [name, setName] = useState('');
  const typed = name.trim();

  const submit = () => {
    if (typed) {
      onName(typed);
    }
  };

  return (
    <View style={styles.wrap}>
      <View>
        <ThemedText type="subtitle">
          {stop.name ? `Not ${stop.name}? ` : ''}
          {Copy.spotQuestion}
          {stop.at ? ` around ${formatClock(stop.at)}` : ''}?
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {formatStuck(stop.stuckSeconds)} there. {Copy.spotRemembered}
        </ThemedText>
      </View>

      {suggestions.length > 0 ? (
        <View style={styles.suggestions}>
          {suggestions.map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              onPress={() => onName(suggestion)}
              style={({ pressed }) => [
                styles.suggestion,
                { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement, borderColor: theme.text },
              ]}>
              <ThemedText type="bold">{suggestion}</ThemedText>
            </Pressable>
          ))}
        </View>
      ) : null}

      <Field
        label={suggestions.length > 0 ? Copy.spotSomewhereElse : Copy.spotName}
        value={name}
        onChangeText={setName}
        onSubmitEditing={submit}
        placeholder="Type a name"
        autoCapitalize="words"
        returnKeyType="done"
        maxLength={MAX_NAME_LENGTH}
      />
      {typed ? <Button label={Copy.save} onPress={submit} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.two + 4,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  suggestion: {
    minHeight: MinTouchTarget,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
  },
});
