import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { MeterAmount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { JamScene } from '@/components/jam-scene';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Fonts, InvoicePaper, Road, ScreenPadding, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth, useShortScreen } from '@/hooks/use-content-width';
import { profileRideCost } from '@/lib/calculations';
import { formatInr } from '@/lib/format';
import { DEFAULT_PROFILE } from '@/lib/storage';

const EXAMPLE_MINUTES = 45;
/** Seconds of stuck time per tick, so the example moves fast enough to notice. */
const DEMO_STEP = 6;

/** The second card shows the meter doing its job. */
function DemoMeter() {
  const width = useContentWidth();
  const [seconds, setSeconds] = useState(12 * 60);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + DEMO_STEP), 900);
    return () => clearInterval(timer);
  }, []);

  return (
    <View>
      <Text style={styles.example}>{Copy.onboardingSpedUp}</Text>
      <MeterAmount value={profileRideCost(DEFAULT_PROFILE, seconds)} width={width} max={104} color={Road.yellow} />
    </View>
  );
}

/** The last card shows what a ride turns into. Priced by the real meter, so it never promises more. */
function ExampleReceipt() {
  return (
    <View style={styles.receipt}>
      <View style={styles.receiptText}>
        <Text style={styles.receiptSmall}>{Copy.onboardingExample}</Text>
        <Text style={styles.receiptPlace}>Silk Board, {EXAMPLE_MINUTES} min</Text>
        <Text style={styles.receiptAmount}>₹{formatInr(profileRideCost(DEFAULT_PROFILE, EXAMPLE_MINUTES * 60))}</Text>
      </View>
      <DueStamp thump />
    </View>
  );
}

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const short = useShortScreen();
  const width = useContentWidth() + ScreenPadding * 2;
  const last = step === Copy.onboarding.length - 1;

  const finish = async (goToSetup: boolean) => {
    await completeOnboarding();
    router.replace(goToSetup ? '/setup' : '/(tabs)');
  };

  return (
    <Screen
      background={Road.asphalt}
      style={styles.screen}
      footer={
        <>
          {last ? (
            <>
              <Button label={Copy.openMeter} variant="meter" onPress={() => void finish(false)} />
              <Button label={Copy.personalise} variant="ghost" inverted onPress={() => void finish(true)} />
            </>
          ) : (
            <>
              <Button label={Copy.next} variant="meter" onPress={() => setStep((value) => value + 1)} />
              <Button label={Copy.skip} variant="ghost" inverted onPress={() => void finish(false)} />
            </>
          )}
        </>
      }>
      <StatusBar style="light" />
      <JamScene width={width} compact={short} style={styles.scene} sign={Copy.onboardingSigns[step]}>
        <View style={[styles.message, short && styles.messageShort]}>
          {last ? <ExampleReceipt /> : null}
          {step === 1 ? <DemoMeter /> : null}
          <Text style={[styles.headline, short && styles.headlineShort, step > 0 && styles.headlineSmall]} maxFontSizeMultiplier={1.15}>
            {Copy.onboarding[step]}
          </Text>
        </View>
      </JamScene>
      <View
        accessible
        accessibilityLabel={`Step ${step + 1} of ${Copy.onboarding.length}`}
        style={styles.progress}>
        {Copy.onboarding.map((card, index) => (
          <View key={card} style={[styles.dash, index <= step && styles.dashDone]} />
        ))}
      </View>
      {short ? null : <ThemedText style={styles.tagline}>{Copy.tagline}</ThemedText>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingTop: 0,
  },
  scene: {
    marginHorizontal: -ScreenPadding,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  message: {
    minHeight: 236,
    justifyContent: 'center',
    gap: Spacing.three,
  },
  messageShort: {
    minHeight: 206,
  },
  example: {
    color: Road.onAsphalt,
    fontFamily: Fonts.condensed,
    fontSize: 17,
    lineHeight: 22,
  },
  receipt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: InvoicePaper.background,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  receiptText: {
    flex: 1,
  },
  receiptSmall: {
    color: InvoicePaper.muted,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 19,
  },
  receiptPlace: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.monoBold,
    fontSize: 15,
    lineHeight: 21,
  },
  receiptAmount: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.display,
    fontSize: 46,
    lineHeight: 50,
  },
  headline: {
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 58,
    lineHeight: 55,
  },
  headlineShort: {
    fontSize: 46,
    lineHeight: 45,
  },
  headlineSmall: {
    fontSize: 34,
    lineHeight: 35,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  dash: {
    width: 44,
    height: 6,
    borderRadius: 2,
    backgroundColor: Road.post,
  },
  dashDone: {
    backgroundColor: Road.white,
  },
  tagline: {
    color: Road.onAsphalt,
    textAlign: 'center',
  },
});
