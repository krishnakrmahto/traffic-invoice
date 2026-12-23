import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { BrakeLamp } from '@/components/brake-lamp';
import { ThemedText } from '@/components/themed-text';
import { Copy } from '@/constants/copy';
import { Road, MaxContentWidth, ScreenPadding } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useActiveRide } from '@/hooks/use-active-ride';
import { profileRideCost } from '@/lib/calculations';
import { formatInr } from '@/lib/format';

/** Docked above the tabs. Starting the meter is one thumb tap from anywhere, and a running ride stays visible. */
export function MeterBar() {
  const { profile } = useApp();
  const session = useActiveRide();
  const tracking = session?.backgroundTracking ?? false;
  const stuck = tracking && Boolean(session?.stuck);
  const detail = !tracking ? Copy.resumeRide : stuck ? Copy.stuck : Copy.moving;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push('/ride')}
      style={({ pressed }) => [styles.bar, { opacity: pressed ? 0.85 : 1 }]}>
      <View style={styles.inner}>
        {session ? (
          <>
            <BrakeLamp on={stuck} size={0.72} />
            <View style={styles.text}>
              <ThemedText type="amount" style={styles.ink}>
                ₹{formatInr(profileRideCost(profile, session.stuckSeconds))}
              </ThemedText>
              <ThemedText type="small" style={styles.muted}>
                {detail}
              </ThemedText>
            </View>
            <ThemedText type="bold" style={styles.ink}>
              Open
            </ThemedText>
          </>
        ) : (
          <>
            <ThemedText type="subtitle" style={[styles.text, styles.ink]}>
              {Copy.stuckNow}
            </ThemedText>
            <View style={styles.start}>
              <ThemedText type="bold" style={styles.startText}>
                {Copy.startRide}
              </ThemedText>
            </View>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: Road.yellow,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: ScreenPadding,
    paddingVertical: 8,
  },
  text: {
    flex: 1,
  },
  ink: {
    color: Road.ink,
  },
  muted: {
    color: Road.inkOnYellow,
  },
  start: {
    backgroundColor: Road.ink,
    borderRadius: 10,
    paddingHorizontal: 18,
    minHeight: 48,
    justifyContent: 'center',
  },
  startText: {
    color: Road.yellow,
  },
});
