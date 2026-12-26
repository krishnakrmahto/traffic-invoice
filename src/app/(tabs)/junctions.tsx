import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Road, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth } from '@/hooks/use-content-width';
import { useTheme } from '@/hooks/use-theme';
import { formatRides, formatStuck } from '@/lib/format';
import { rankJunctions } from '@/lib/junctions';

const LIGHT_WIDTH = 10;
const LIGHT_GAP = 5;
const MINUTES_PER_LIGHT = [1, 2, 3, 4, 5, 10, 20, 50, 100, 200, 500];

/** Smallest round number of minutes per light that keeps the longest queue on one line. */
function lightUnit(maxMinutes: number, width: number): number {
  const fits = Math.floor((width + LIGHT_GAP) / (LIGHT_WIDTH + LIGHT_GAP)) - 1;
  return MINUTES_PER_LIGHT.find((unit) => maxMinutes / unit <= fits) ?? Math.ceil(maxMinutes / fits);
}

/** Traffic seen from behind: one brake light per few minutes. */
function Queue({ minutes, unit }: { minutes: number; unit: number }) {
  return (
    <View style={styles.queue} importantForAccessibility="no-hide-descendants" aria-hidden>
      {Array.from({ length: Math.max(1, Math.round(minutes / unit)) }, (_, index) => (
        <View key={index} style={styles.light} />
      ))}
    </View>
  );
}

export default function JunctionsScreen() {
  const { rides } = useApp();
  const theme = useTheme();
  const ranks = rankJunctions(rides);
  const width = useContentWidth();
  const unit = lightUnit(ranks[0]?.stuckMinutes ?? 1, width);

  return (
    <Screen tabBar>
      <View style={styles.intro}>
        <ThemedText type="display">Worst Junctions</ThemedText>
        <ThemedText themeColor="textSecondary">
          {ranks.length > 0 ? 'Ranked by the minutes you were stuck there.' : Copy.emptyJunctions}
        </ThemedText>
      </View>

      {ranks.length > 0 ? (
        <>
          <View style={styles.legend}>
            <View style={styles.light} />
            <ThemedText type="small">= {unit} min of yours</ThemedText>
          </View>
          <View>
            {ranks.map((junction, index) => {
              const type = index === 0 ? 'display' : 'subtitle';
              return (
                <View key={junction.name} style={[styles.row, { borderColor: theme.rule }]}>
                  <View style={styles.heading}>
                    <ThemedText type={type} style={styles.name}>
                      {index + 1}. {junction.name}
                    </ThemedText>
                    <ThemedText type={type}>{formatStuck(junction.stuckMinutes * 60)}</ThemedText>
                  </View>
                  <Queue minutes={junction.stuckMinutes} unit={unit} />
                  <ThemedText type="small" themeColor="textSecondary">
                    Stuck here on {formatRides(junction.rides)}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Button label={Copy.startRide} onPress={() => router.push('/ride')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.one,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  row: {
    borderTopWidth: 1.5,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  name: {
    flex: 1,
  },
  queue: {
    flexDirection: 'row',
    gap: LIGHT_GAP,
  },
  light: {
    width: LIGHT_WIDTH,
    height: 15,
    borderRadius: 3,
    backgroundColor: Road.lampOn,
  },
});
