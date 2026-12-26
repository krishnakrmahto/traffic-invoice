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
import { isGpsLost } from '@/lib/ride-session';

type MeterBarProps = {
  /** Offers to start a ride when none is running. */
  offerStart: boolean;
};

/** Docked above the tabs. A running ride is visible from every tab. */
export function MeterBar({ offerStart }: MeterBarProps) {
  const { profile } = useApp();
  const session = useActiveRide();
  const tracking = session?.backgroundTracking ?? false;
  const lost = session != null && isGpsLost(session);
  const waiting = session != null && !session.lastSample;
  const stuck = tracking && !lost && Boolean(session?.stuck);
  const detail = session?.pausedAt
    ? Copy.pausedRide
    : !tracking
      ? Copy.resumeRide
      : waiting
        ? Copy.waitingWord
        : lost
          ? `${Copy.lostWord}. ${Copy.lostDetail}`
          : stuck
            ? Copy.stuck
            : Copy.moving;

  if (!session && !offerStart) {
    return null;
  }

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
              {Copy.settingOff}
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
