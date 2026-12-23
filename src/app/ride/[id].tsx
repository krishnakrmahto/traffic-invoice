import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View, type ScrollViewInstance, type ViewInstance } from 'react-native';

import { RideReceipt } from '@/components/ride-receipt';
import { Screen } from '@/components/screen';
import { SharePoster, ridePoster } from '@/components/share-poster';
import { SpotNamer } from '@/components/spot-namer';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth } from '@/hooks/use-content-width';
import { suggestNames } from '@/lib/places';
import { captureAndShare, STORY_HEIGHT, STORY_WIDTH } from '@/lib/share';
import { stopToName } from '@/lib/stops';
import type { Stop } from '@/lib/types';

export default function RideSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { nameRideSpot, places, rides } = useApp();
  const ride = rides.find((item) => item.id === id);
  const posterRef = useRef<ViewInstance>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const width = useContentWidth();
  const [error, setError] = useState('');
  const [tapped, setTapped] = useState<Stop>();
  const [spotSaved, setSpotSaved] = useState(false);

  if (!ride) {
    return (
      <Screen>
        <ThemedText>Ride not found.</ThemedText>
        <Button label="Back home" onPress={() => router.replace('/(tabs)')} />
      </Screen>
    );
  }

  // One question per visit. Any other stop can still be named by tapping it.
  const asking = tapped ?? (spotSaved ? undefined : stopToName(ride));

  const nameIt = async (stop: Stop, name: string) => {
    await nameRideSpot(ride, stop, name);
    setTapped(undefined);
    setSpotSaved(true);
  };

  const openStop = (stop: Stop) => {
    setTapped(stop);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const share = async () => {
    setError('');
    try {
      await captureAndShare(posterRef, 'Traffic Bill ride receipt', {
        width: STORY_WIDTH,
        height: STORY_HEIGHT,
      });
    } catch (shareError) {
      setError(shareError instanceof Error ? shareError.message : 'Could not share the receipt.');
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <Screen
        scrollRef={scrollRef}
        footer={
          <>
            {error ? (
              <ThemedText type="smallBold" themeColor="stamp" accessibilityLiveRegion="assertive">
                {error}
              </ThemedText>
            ) : null}
            <Button label="Share this ride" onPress={() => void share()} />
            <Button label="Back to my bill" variant="secondary" onPress={() => router.replace('/(tabs)')} />
          </>
        }>
        {asking ? (
          <SpotNamer
            key={asking.at}
            stop={asking}
            suggestions={suggestNames(asking, places)}
            onName={(name) => void nameIt(asking, name)}
          />
        ) : null}
        <View>
          {spotSaved && !asking ? (
            <ThemedText type="smallBold" themeColor="signal" accessibilityLiveRegion="polite" style={styles.saved}>
              {Copy.spotSaved}
            </ThemedText>
          ) : null}
          <RideReceipt ride={ride} width={width} onStop={openStop} />
        </View>
        <View style={styles.poster}>
          <ThemedText type="subtitle">Your share image</ThemedText>
          <SharePoster poster={ridePoster(ride)} previewHeight={420} captureRef={posterRef} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  saved: {
    paddingBottom: Spacing.two,
  },
  poster: {
    gap: Spacing.two,
  },
});
