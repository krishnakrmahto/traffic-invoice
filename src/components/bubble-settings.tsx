import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { BUBBLE_TIME_OPTIONS, Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useBubblePermission } from '@/hooks/use-bubble-permission';
import type { BubbleTime } from '@/lib/types';

const SHOWN_OPTIONS = [
  { id: 'on', label: 'On' },
  { id: 'off', label: 'Off' },
] as const;

type BubbleSettingsProps = {
  on: boolean;
  onToggle: (on: boolean) => void;
  value: BubbleTime;
  onChange: (value: BubbleTime) => void;
};

/** Offers the permission first, then the choice of time once the bubble can be shown. */
export function BubbleSettings({ on, onToggle, value, onChange }: BubbleSettingsProps) {
  const { supported, allowed, ask } = useBubblePermission();
  if (!supported) {
    return null;
  }
  if (allowed) {
    return (
      <>
        <Segmented
          label={Copy.bubbleLabel}
          options={SHOWN_OPTIONS}
          value={on ? 'on' : 'off'}
          onChange={(next) => onToggle(next === 'on')}
          hint={Copy.bubbleTimeHint}
        />
        {on ? (
          <Segmented label={Copy.bubbleTimeLabel} options={BUBBLE_TIME_OPTIONS} value={value} onChange={onChange} />
        ) : null}
      </>
    );
  }
  return (
    <View style={styles.off}>
      <ThemedText type="smallBold">{Copy.bubbleLabel}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {Copy.bubbleOff}
      </ThemedText>
      <Button label={Copy.bubbleTurnOn} variant="secondary" onPress={ask} />
    </View>
  );
}

const styles = StyleSheet.create({
  off: {
    gap: Spacing.two,
  },
});
