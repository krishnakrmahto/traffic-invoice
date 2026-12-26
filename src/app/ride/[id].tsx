import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, type ScrollViewInstance } from 'react-native';

import { RideReceipt } from '@/components/ride-receipt';
import { Screen } from '@/components/screen';
import { ShareSheet } from '@/components/share-sheet';
import { SpotNamer } from '@/components/spot-namer';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { useApp } from '@/context/app-context';
import { useBubblePermission } from '@/hooks/use-bubble-permission';
import { useContentWidth } from '@/hooks/use-content-width';
import { suggestNames } from '@/lib/places';
import { ridePoster } from '@/lib/poster';
import { rideShareCaption } from '@/lib/share-caption';
import { stopToName } from '@/lib/stops';
import type { Stop } from '@/lib/types';

/** Long enough for the question to be on the page before scrolling to it. */
const SCROLL_DELAY_MS = 60;

export default function RideSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { nameRideSpot, places, profile, rides } = useApp();
  const ride = rides.find((item) => item.id === id);
  const bubble = useBubblePermission();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const width = useContentWidth();
  const [shareOpen, setShareOpen] = useState(false);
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
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), SCROLL_DELAY_MS);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <Screen
        scrollRef={scrollRef}
        footer={
          <>
            {ride.noGps ? null : <Button label={Copy.shareRideTitle} onPress={() => setShareOpen(true)} />}
            <Button label="Back to my bill" variant="secondary" onPress={() => router.replace('/(tabs)')} />
          </>
        }>
        <RideReceipt ride={ride} places={places} width={width} onStop={openStop} />
        {spotSaved && !asking ? (
          <ThemedText type="smallBold" themeColor="signal" accessibilityLiveRegion="polite">
            {Copy.spotSaved}
          </ThemedText>
        ) : null}
        {bubble.supported && !bubble.allowed ? (
          <Pressable accessibilityRole="button" hitSlop={12} onPress={bubble.ask}>
            <ThemedText type="small" style={styles.link}>
              {Copy.bubbleOffer}
            </ThemedText>
          </Pressable>
        ) : null}
        {asking ? (
          <SpotNamer
            key={asking.at}
            stop={asking}
            suggestions={suggestNames(asking, places)}
            onName={(name) => void nameIt(asking, name)}
          />
        ) : null}
      </Screen>

      <ShareSheet
        visible={shareOpen}
        title={Copy.shareRideTitle}
        posterFor={(details) => ridePoster(ride, profile.name, details)}
        captionFor={(details) => rideShareCaption(ride, details)}
        onClose={() => setShareOpen(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  link: {
    textDecorationLine: 'underline',
  },
});
