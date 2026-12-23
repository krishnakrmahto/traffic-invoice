import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Copy } from '@/constants/copy';
import { Road, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth } from '@/hooks/use-content-width';
import { useTheme } from '@/hooks/use-theme';
import { rankJunctions } from '@/lib/junctions';

const LIGHT_WIDTH = 10;
const LIGHT_GAP = 5;
const MINUTES_PER_LIGHT = [1, 2, 3, 4, 5, 10, 20, 50, 100, 200, 500];

/** Smallest round number of minutes per light that keeps the longest queue on one line. */
function lightUnit(maxMinutes: number, width: number): number {
  const fits = Math.floor((width + LIGHT_GAP) / (LIGHT_WIDTH + LIGHT_GAP)) - 1;
  return MINUTES_PER_LIGHT.find((unit) => maxMinutes / unit <= fits) ?? Math.ceil(maxMinutes / fits);
}

/** Traffic seen from behind: one brake light per few minutes. Lit ones are yours. */
function Queue({ recorded, sample, unit }: { recorded: number; sample: number; unit: number }) {
  const theme = useTheme();
  const lit = recorded > 0 ? Math.max(1, Math.round(recorded / unit)) : 0;
  const unlit = sample > 0 ? Math.max(1, Math.round(sample / unit)) : 0;

  return (
    <View style={styles.queue} importantForAccessibility="no-hide-descendants" aria-hidden>
      {Array.from({ length: lit + unlit }, (_, index) => (
        <View
          key={index}
          style={[
            styles.light,
            index < lit
              ? { backgroundColor: Road.lampOn, borderColor: Road.lampOn }
              : { borderColor: theme.textSecondary },
          ]}
        />
      ))}
    </View>
  );
}

export default function JunctionsScreen() {
  const { rides } = useApp();
  const theme = useTheme();
  const ranks = rankJunctions(rides);
  const hasRecorded = ranks.some((item) => item.recordedMinutes > 0);
  const width = useContentWidth();
  const unit = lightUnit(Math.max(...ranks.map((item) => item.stuckMinutes), 1), width);

  return (
    <Screen tabBar>
      <View style={styles.intro}>
        <ThemedText type="display">Worst Junctions</ThemedText>
        <ThemedText type="bold">{Copy.onThisPhone}</ThemedText>
        <ThemedText themeColor="textSecondary">
          {hasRecorded
            ? 'Ranked by your stuck minutes, plus a small sample. Not live city data.'
            : `${Copy.sampleRanking} Not live city data.`}
        </ThemedText>
      </View>

      <View style={styles.legend}>
        <View style={[styles.light, { backgroundColor: Road.lampOn, borderColor: Road.lampOn }]} />
        <ThemedText type="small">Your minutes</ThemedText>
        <View style={[styles.light, styles.legendGap, { borderColor: theme.textSecondary }]} />
        <ThemedText type="small">Sample</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.unit}>
          1 light = {unit} min
        </ThemedText>
      </View>

      <View>
        {ranks.map((junction, index) => {
          const worst = index === 0;
          return (
            <View key={junction.name} style={[styles.row, { borderColor: theme.rule }]}>
              <View style={styles.heading}>
                <ThemedText type={worst ? 'display' : 'subtitle'} style={styles.name}>
                  {index + 1}. {junction.name}
                </ThemedText>
                <ThemedText type={worst ? 'display' : 'subtitle'}>
                  {Math.round(junction.stuckMinutes)}
                  <ThemedText type="small" themeColor="textSecondary">
                    {' '}
                    min
                  </ThemedText>
                </ThemedText>
              </View>
              <Queue
                recorded={junction.recordedMinutes}
                sample={junction.stuckMinutes - junction.recordedMinutes}
                unit={unit}
              />
              {junction.recordedMinutes > 0 ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {junction.recordedMinutes.toFixed(1)} min from your rides
                </ThemedText>
              ) : null}
            </View>
          );
        })}
      </View>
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
  legendGap: {
    marginLeft: Spacing.two,
  },
  unit: {
    flex: 1,
    textAlign: 'right',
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
    borderWidth: 1.5,
  },
});
