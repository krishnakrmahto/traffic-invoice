import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe, ReduceMotion } from 'react-native-reanimated';

import { BillCard } from '@/components/bill-card';
import { Screen } from '@/components/screen';
import { ShareSheet } from '@/components/share-sheet';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Copy, PERIOD_OPTIONS } from '@/constants/copy';
import { Road } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth } from '@/hooks/use-content-width';
import { billFromRides } from '@/lib/bill';
import { worstRecordedJunction } from '@/lib/junctions';
import { ridesIn, type Period } from '@/lib/periods';
import { billPoster } from '@/lib/poster';
import { billShareCaption } from '@/lib/share-caption';

const Print = new Keyframe({
  0: { transform: [{ translateY: -560 }] },
  100: { transform: [{ translateY: 0 }] },
});

export default function BillScreen() {
  const { share: openShare, period: openPeriod } = useLocalSearchParams<{ share?: string; period?: Period }>();
  const width = useContentWidth();
  const { profile, rides: allRides } = useApp();
  const [period, setPeriod] = useState<Period>(
    PERIOD_OPTIONS.find((option) => option.id === openPeriod)?.id ?? 'all',
  );
  const [shareOpen, setShareOpen] = useState(openShare === '1');
  const rides = ridesIn(allRides, period);
  const bill = billFromRides(rides, profile.workingHoursPerDay);
  const printing = openShare !== '1';

  return (
    <>
      <Screen
        footer={
          bill ? (
            <Button label={Copy.shareCardTitle} onPress={() => setShareOpen(true)} />
          ) : (
            <Button label="Back home" onPress={() => router.replace('/(tabs)')} />
          )
        }>
        <Segmented label="Bill for" options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
        {bill ? (
          <View>
            <View style={styles.slot} />
            <View style={styles.feed}>
              <Animated.View
                entering={printing ? Print.duration(600).reduceMotion(ReduceMotion.System) : undefined}>
                <BillCard bill={bill} width={width} from={profile.name} printing={printing} />
              </Animated.View>
            </View>
          </View>
        ) : (
          <ThemedText themeColor="textSecondary">
            {allRides.length > 0 ? Copy.emptyPeriod : Copy.emptyHistory}
          </ThemedText>
        )}
      </Screen>

      {bill ? (
        <ShareSheet
          visible={shareOpen}
          title={Copy.shareCardTitle}
          posterFor={(details) => billPoster(bill, worstRecordedJunction(rides), profile.name, details)}
          captionFor={(details) => billShareCaption(bill, period, details)}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  // The bill comes out of the meter's printer slot.
  slot: {
    height: 12,
    marginHorizontal: -8,
    borderRadius: 6,
    backgroundColor: Road.rubber,
    zIndex: 1,
  },
  feed: {
    marginTop: -6,
    overflow: 'hidden',
    paddingBottom: 6,
  },
});
