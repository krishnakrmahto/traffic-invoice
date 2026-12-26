import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useBackgroundLocation } from '@/hooks/use-background-location';

/** Offers background location outside a ride, so nobody has to deal with it on the road. */
export function BackgroundSettings() {
  const { supported, allowed, ask } = useBackgroundLocation();
  if (!supported) {
    return null;
  }
  return (
    <View style={styles.wrap}>
      <ThemedText type="smallBold">{Copy.backgroundLabel}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {allowed ? Copy.backgroundOn : Copy.backgroundOff}
      </ThemedText>
      {allowed ? null : <Button label={Copy.keepMeterRunning} variant="secondary" onPress={ask} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.two,
  },
});
