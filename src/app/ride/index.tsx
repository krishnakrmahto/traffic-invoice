import * as Location from 'expo-location';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MeterAmount } from '@/components/amount';
import { BrakeLamp } from '@/components/brake-lamp';
import { RoadSign } from '@/components/road-sign';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { HoldButton } from '@/components/ui/hold-button';
import { Copy } from '@/constants/copy';
import { Road, Fonts, MaxContentWidth, Meter, ScreenPadding, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useContentWidth, useShortScreen } from '@/hooks/use-content-width';
import {
  normalizeCostBasis,
  profileRideCost,
  profileRideFuel,
  rideFuelLitres,
} from '@/lib/calculations';
import { createId, formatClock } from '@/lib/format';
import { junctionSign } from '@/lib/junctions';
import { elapsedSeconds, isGpsLost, type RideSession } from '@/lib/ride-session';
import {
  clearRideSession,
  ensureRideSession,
  loadRideSession,
  pauseRideSession,
  resumeRideSession,
} from '@/lib/ride-session-store';
import {
  startBackgroundRideTracking,
  stopRideTracking,
  watchForegroundRide,
} from '@/lib/ride-tracking';
import { longestStopFields, stopsFromSamples } from '@/lib/stops';
import type { Ride } from '@/lib/types';

function RideKeepAwake() {
  useKeepAwake('traffic-bill-ride', { suppressDeactivateWarnings: true });
  return null;
}

function clock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Permission steps. Plain on purpose: this is the moment to be trusted, not funny. */
function RoadCard({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  const short = useShortScreen();
  return (
    <Screen background={Road.asphalt} style={styles.roadCard} footer={children}>
      <StatusBar style="light" />
      <RoadSign compact={short} sign={junctionSign()} />
      <View>
        <ThemedText style={[styles.roadTitle, short && styles.roadTitleShort]} maxFontSizeMultiplier={1.15}>
          {title}
        </ThemedText>
        <ThemedText style={styles.roadBody}>{body}</ThemedText>
      </View>
    </Screen>
  );
}

type PermissionStep = 'loading' | 'explain' | 'background' | 'granted' | 'denied';

export default function LiveRideScreen() {
  const { places, profile, upsertRide } = useApp();
  const [permission, setPermission] = useState<PermissionStep>('loading');
  const [backgroundTracking, setBackgroundTracking] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [hasFix, setHasFix] = useState(false);
  const [lost, setLost] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stuckSeconds, setStuckSeconds] = useState(0);
  const [pausedAt, setPausedAt] = useState<string | null>(null);
  // Ending, pausing, or resuming.
  const [busy, setBusy] = useState(false);

  const sessionRef = useRef<RideSession | null>(null);
  const subscription = useRef<Location.LocationSubscription | null>(null);

  const costBasis = normalizeCostBasis(profile.costBasis);
  const rupees = profileRideCost(profile, stuckSeconds);
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const width = useContentWidth();

  const syncFromSession = (session: RideSession | null) => {
    if (!session) {
      return;
    }
    sessionRef.current = session;
    setStuck(session.stuck);
    setHasFix(session.lastSample != null);
    setStuckSeconds(session.stuckSeconds);
    setLost(isGpsLost(session));
    setBackgroundTracking(session.backgroundTracking);
    setElapsed(elapsedSeconds(session));
    setPausedAt(session.pausedAt);
  };

  const beginRide = async () => {
    const session = await ensureRideSession();
    syncFromSession(session);
    setPermission('granted');
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const existing = await loadRideSession();
      if (cancelled) {
        return;
      }
      if (existing) {
        syncFromSession(existing);
        setPermission('granted');
        return;
      }
      // Explained once. After that, starting a ride is a single tap.
      const { granted } = await Location.getForegroundPermissionsAsync();
      if (cancelled) {
        return;
      }
      if (!granted) {
        setPermission('explain');
        return;
      }
      syncFromSession(await ensureRideSession());
      if (!cancelled) {
        setPermission('granted');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // The ride can be paused or resumed from the bubble while this screen is in the background.
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void loadRideSession().then(syncFromSession);
      }
    });
    return () => listener.remove();
  }, []);

  const askForegroundPermission = async () => {
    const result = await Location.requestForegroundPermissionsAsync();
    if (result.status !== 'granted') {
      setPermission('denied');
      return;
    }
    if (Platform.OS === 'web') {
      await beginRide();
      return;
    }
    const background = await Location.getBackgroundPermissionsAsync();
    if (background.status === 'granted') {
      await beginRide();
      return;
    }
    setPermission('background');
  };

  const askBackgroundPermission = async () => {
    await Location.requestBackgroundPermissionsAsync();
    await beginRide();
  };

  const paused = pausedAt != null;

  useEffect(() => {
    if (permission !== 'granted' || paused) {
      return;
    }

    let cancelled = false;

    const startTracking = async () => {
      const session = await ensureRideSession();
      if (cancelled) {
        return;
      }
      syncFromSession(session);

      const startedInBackground = await startBackgroundRideTracking();
      if (cancelled) {
        return;
      }
      setBackgroundTracking(startedInBackground);
      if (startedInBackground) {
        return;
      }

      subscription.current?.remove();
      const nextSubscription = await watchForegroundRide(() => {
        void loadRideSession().then((next) => {
          if (!cancelled) {
            syncFromSession(next);
          }
        });
      });
      if (cancelled) {
        nextSubscription.remove();
        return;
      }
      subscription.current = nextSubscription;
    };

    void startTracking();

    const timer = setInterval(() => {
      void loadRideSession().then((session) => {
        if (!cancelled) {
          syncFromSession(session);
        }
      });
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(timer);
      subscription.current?.remove();
      subscription.current = null;
    };
  }, [permission, paused]);

  const stopTracking = async () => {
    subscription.current?.remove();
    subscription.current = null;
    await stopRideTracking();
  };

  const pauseRide = async () => {
    setBusy(true);
    await stopTracking();
    syncFromSession(await pauseRideSession());
    setBusy(false);
  };

  const resumeRide = async () => {
    setBusy(true);
    syncFromSession(await resumeRideSession());
    setBusy(false);
  };

  const endRide = async () => {
    setBusy(true);
    await stopTracking();
    const session = (await loadRideSession()) ?? sessionRef.current;
    const stops = stopsFromSamples(session?.samples ?? [], places);
    const stuckTotal = session?.stuckSeconds ?? stuckSeconds;
    const ride: Ride = {
      id: createId(),
      startedAt: session?.startedAt ?? new Date().toISOString(),
      // Ending a paused ride means it was over when it was paused.
      endedAt: session?.pausedAt ?? new Date().toISOString(),
      pausedSeconds: session?.pausedSeconds || undefined,
      stuckSeconds: stuckTotal,
      distanceKm: session?.distanceKm ?? 0,
      rupeesLost: profileRideCost(profile, stuckTotal),
      fuelLitres: rideFuelLitres(stuckTotal, profile.vehicle),
      fuelRupees: profileRideFuel(profile, stuckTotal),
      // One reading on its own measures nothing.
      noGps: (session?.samples.length ?? 0) < 2 || undefined,
      stops,
      ...longestStopFields(stops, stuckTotal),
      costBasis,
    };
    await upsertRide(ride);
    await clearRideSession();
    router.replace(`/ride/${ride.id}`);
  };

  if (permission === 'loading') {
    return <Screen background={Road.asphalt} />;
  }

  const backHome = (
    <Button label="Back home" variant="ghost" inverted onPress={() => router.replace('/(tabs)')} />
  );

  if (permission === 'explain') {
    return (
      <RoadCard title="Start it, then put the phone away." body={Copy.locationExplanation}>
        <Button
          label="Allow location for this ride"
          variant="meter"
          onPress={() => void askForegroundPermission()}
        />
        {backHome}
      </RoadCard>
    );
  }

  if (permission === 'background') {
    return (
      <RoadCard title="Using Maps too?" body={Copy.locationBackgroundExplanation}>
        <Button label={Copy.keepMeterRunning} variant="meter" onPress={() => void askBackgroundPermission()} />
        <Button
          label={Copy.continueWithoutBackground}
          variant="secondary"
          inverted
          onPress={() => void beginRide()}
        />
        {backHome}
      </RoadCard>
    );
  }

  if (permission === 'denied') {
    return (
      <RoadCard title="Live ride needs location" body={Copy.locationDenied}>
        <Button label={Copy.tryAgain} variant="meter" onPress={() => void askForegroundPermission()} />
        {Platform.OS === 'web' ? null : (
          <Button
            label={Copy.openSettings}
            variant="secondary"
            inverted
            onPress={() => void Linking.openSettings()}
          />
        )}
        {backHome}
      </RoadCard>
    );
  }

  const state = paused ? 'paused' : !hasFix ? 'waiting' : lost ? 'lost' : stuck ? 'stuck' : 'moving';
  const palette = Meter[scheme][state === 'paused' || state === 'lost' ? 'waiting' : state];
  const word = {
    paused: Copy.pausedWord,
    waiting: Copy.waitingWord,
    lost: Copy.lostWord,
    stuck: Copy.stuckWord,
    moving: Copy.movingWord,
  }[state];
  const detail = {
    paused: pausedAt ? `Since ${formatClock(pausedAt)}` : '',
    waiting: Copy.waitingDetail,
    lost: Copy.lostDetail,
    stuck: Copy.stuckDetail,
    moving: Copy.movingDetail,
  }[state];
  const color = { color: palette.text };
  const muted = { color: palette.muted };

  return (
    <View style={[styles.ride, { backgroundColor: palette.background }]}>
      <StatusBar style="light" />
      <RideKeepAwake />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.rideSafe}>
        <View style={styles.status}>
          <View accessible accessibilityLiveRegion="polite" style={styles.statusText}>
            <ThemedText style={[styles.word, color]} maxFontSizeMultiplier={1.1} numberOfLines={1}>
              {word}
            </ThemedText>
            <ThemedText type="bold" style={muted}>
              {detail}
            </ThemedText>
          </View>
          {backgroundTracking || paused ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={paused ? 'Leave this screen. The ride stays paused.' : 'Leave this screen. The meter keeps running.'}
              hitSlop={8}
              onPress={() => router.replace('/(tabs)')}
              style={styles.minimise}>
              <SymbolView
                name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
                tintColor={palette.text}
                size={34}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.meter}>
          <MeterAmount value={rupees} width={width} max={176} color={palette.amount} />
        </View>

        <View style={styles.readings}>
          <Reading label="Stuck" value={clock(stuckSeconds)} color={palette.text} muted={palette.muted} />
          <Reading label="Ride" value={clock(elapsed)} color={palette.text} muted={palette.muted} />
        </View>
        <ThemedText type="small" style={[styles.tracking, muted]}>
          {paused
            ? backgroundTracking
              ? Copy.pausedKeepingGps
              : Copy.pausedTracking
            : backgroundTracking
              ? Copy.trackingBackground
              : Copy.backgroundLimited}
        </ThemedText>
        <View style={styles.pause}>
          {paused ? (
            <Button
              label={Copy.continueRide}
              variant="meter"
              disabled={busy}
              onPress={() => void resumeRide()}
              style={styles.resume}
            />
          ) : (
            <HoldButton
              label={Copy.pauseRide}
              holdingLabel={Copy.endRideHolding}
              outline={palette.text}
              disabled={busy}
              onComplete={() => void pauseRide()}
            />
          )}
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bumper}>
        <View style={styles.bumperRow}>
          <BrakeLamp on={state === 'stuck'} size={1.5} />
          <HoldButton
            label={Copy.endRide}
            holdingLabel={Copy.endRideHolding}
            disabled={busy}
            onComplete={() => void endRide()}
          />
          <BrakeLamp on={state === 'stuck'} size={1.5} />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Reading({ label, value, color, muted }: { label: string; value: string; color: string; muted: string }) {
  return (
    <View accessible style={styles.reading}>
      <ThemedText style={[styles.readingValue, { color }]} maxFontSizeMultiplier={1.15} numberOfLines={1}>
        {value}
      </ThemedText>
      <ThemedText type="smallBold" style={{ color: muted }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  roadCard: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingTop: 0,
  },
  roadTitle: {
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 50,
    lineHeight: 49,
    paddingVertical: 20,
  },
  roadTitleShort: {
    fontSize: 38,
    lineHeight: 38,
    paddingVertical: 8,
  },
  roadBody: {
    color: Road.white,
  },
  ride: {
    flex: 1,
  },
  rideSafe: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: ScreenPadding,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: Spacing.three,
  },
  statusText: {
    flex: 1,
  },
  word: {
    fontFamily: Fonts.display,
    fontSize: 68,
    lineHeight: 66,
  },
  minimise: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meter: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.two,
  },
  readings: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  reading: {
    flex: 1,
  },
  readingValue: {
    fontFamily: Fonts.display,
    fontSize: 46,
    lineHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  tracking: {
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two + 4,
  },
  pause: {
    flexDirection: 'row',
    paddingBottom: Spacing.three,
  },
  resume: {
    flex: 1,
  },
  bumper: {
    backgroundColor: Road.rubber,
  },
  bumperRow: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
});
