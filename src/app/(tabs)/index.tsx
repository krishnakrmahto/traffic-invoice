import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Amount } from '@/components/amount';
import { JamScene } from '@/components/jam-scene';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Fonts, MinTouchTarget, Radius, Road, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth, useShortScreen } from '@/hooks/use-content-width';
import { useTheme } from '@/hooks/use-theme';
import { billFromRides } from '@/lib/bill';
import { includesSalary, normalizeCostBasis } from '@/lib/calculations';
import { formatInr, formatRides, formatStuck } from '@/lib/format';
import { junctionSign, worstRecordedJunction } from '@/lib/junctions';
import { ridesIn, totalIn, type Period } from '@/lib/periods';
import { rideTitle } from '@/lib/stops';

const SCENE_PADDING = 40;

/** What this week or month cost, next to the one before. Opens that bill. */
function PeriodTile({ period, label, before }: { period: Exclude<Period, 'all'>; label: string; before: string }) {
  const { rides } = useApp();
  const theme = useTheme();
  const hadBefore = ridesIn(rides, period, 1).length > 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/bill', params: { period } })}
      style={({ pressed }) => [styles.tile, { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.6 : 1 }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="amount">₹{formatInr(totalIn(rides, period))}</ThemedText>
      {hadBefore ? (
        <ThemedText type="small" themeColor="textSecondary">
          {before} ₹{formatInr(totalIn(rides, period, 1))}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}

export default function HomeScreen() {
  const { profile, rides } = useApp();
  const theme = useTheme();
  const width = useContentWidth();
  const short = useShortScreen();
  const bill = billFromRides(rides, profile.workingHoursPerDay);
  const worst = worstRecordedJunction(rides);
  const needsSalary = includesSalary(normalizeCostBasis(profile.costBasis)) && profile.annualCtc <= 0;

  return (
    <Screen tabBar style={styles.screen}>
      <View style={styles.wordmark}>
        <ThemedText type="subtitle">{Copy.appName}</ThemedText>
        <ThemedText type="bold" themeColor="textSecondary" style={styles.kannada}>
          {Copy.appNameKannada}
        </ThemedText>
      </View>

      {bill ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${Copy.owedToYou} ${formatInr(bill.totalInr)} rupees so far. Open the bill.`}
            onPress={() => router.push('/bill')}
            style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
            <JamScene
              width={width}
              compact={short}
              braking={bill.totalInr > 0}
              style={styles.scene}
              sign={{ ...junctionSign(worst), detail: worst ? Copy.worstJunction : undefined }}>
              <Text style={styles.owed}>{Copy.owedToYou}</Text>
              <Amount value={bill.totalInr} width={width - SCENE_PADDING} max={104} color={Road.yellow} />
              <Text style={styles.painted}>
                {bill.comparison
                  ? `${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}`
                  : Copy.nothingLost}
              </Text>
              <Text style={styles.view}>{Copy.viewInvoice}</Text>
            </JamScene>
          </Pressable>

          <View style={styles.tiles}>
            <PeriodTile period="week" label="This week" before="Last week" />
            <PeriodTile period="month" label="This month" before="Last month" />
          </View>

          <Button
            label={Copy.shareCardTitle}
            variant="secondary"
            onPress={() => router.push({ pathname: '/bill', params: { share: '1' } })}
          />

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/ride/${bill.latest.id}`)}
            style={({ pressed }) => [styles.last, { borderColor: theme.rule, opacity: pressed ? 0.6 : 1 }]}>
            <View style={styles.lastText}>
              <ThemedText type="bold">{Copy.lastRide}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {rideTitle(bill.latest)}, {formatStuck(bill.latest.stuckSeconds)} stuck
              </ThemedText>
            </View>
            <ThemedText type="amount">₹{formatInr(bill.latest.rupeesLost)}</ThemedText>
          </Pressable>
        </>
      ) : (
        <JamScene width={width} compact={short} style={styles.scene} sign={junctionSign()}>
          <Text style={[styles.question, short && styles.questionShort]}>{Copy.emptyHomeTitle}</Text>
          <Text style={styles.painted}>{Copy.emptyHome}</Text>
        </JamScene>
      )}

      {needsSalary ? (
        <View style={styles.personalise}>
          <Button label={Copy.personalise} variant="secondary" onPress={() => router.push('/setup')} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
            {Copy.defaultCtcNote}
          </ThemedText>
        </View>
      ) : null}

      <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
        {Copy.disclaimer}
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  wordmark: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kannada: {
    lineHeight: 28,
  },
  scene: {
    borderRadius: Radius.lg,
  },
  owed: {
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 34,
  },
  question: {
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 54,
    lineHeight: 52,
    paddingBottom: 8,
  },
  questionShort: {
    fontSize: 42,
    lineHeight: 41,
    paddingVertical: 4,
  },
  painted: {
    color: Road.white,
    fontFamily: Fonts.condensed,
    fontSize: 20,
    lineHeight: 26,
  },
  view: {
    color: Road.yellow,
    fontFamily: Fonts.condensed,
    fontSize: 18,
    lineHeight: 26,
    textDecorationLine: 'underline',
  },
  tiles: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  tile: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
  },
  personalise: {
    gap: Spacing.two,
  },
  last: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MinTouchTarget,
    borderTopWidth: 1.5,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  lastText: {
    flex: 1,
  },
  disclaimer: {
    textAlign: 'center',
  },
});
