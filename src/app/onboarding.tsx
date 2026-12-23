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
import { Colors, Fonts, Road, ScreenPadding, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth, useShortScreen } from '@/hooks/use-content-width';

/** The second card shows the meter doing its job. */
function DemoMeter() {
  const width = useContentWidth();
  const [rupees, setRupees] = useState(128);

  useEffect(() => {
    const timer = setInterval(() => setRupees((value) => value + 1), 900);
    return () => clearInterval(timer);
  }, []);

  return <MeterAmount value={rupees} width={width} max={104} color={Road.yellow} />;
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
            <Button label={Copy.setSalary} variant="meter" onPress={() => void finish(true)} />
          ) : (
            <Button label={Copy.next} variant="meter" onPress={() => setStep((value) => value + 1)} />
          )}
          <Button label={Copy.skip} variant="ghost" inverted onPress={() => void finish(false)} />
        </>
      }>
      <StatusBar style="light" />
      <JamScene width={width} compact={short} style={styles.scene} sign={Copy.onboardingSigns[step]}>
        <View style={[styles.message, short && styles.messageShort]}>
          {last ? <DueStamp key="stamp" size={1.2} thump color={Colors.dark.stamp} /> : null}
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
