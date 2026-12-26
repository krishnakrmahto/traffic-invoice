import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { BackgroundSettings } from '@/components/background-settings';
import { BubbleSettings } from '@/components/bubble-settings';
import { CostBasisPicker } from '@/components/cost-basis-picker';
import { ExternalLink } from '@/components/external-link';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { VehiclePicker } from '@/components/vehicle-picker';
import { Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useTheme } from '@/hooks/use-theme';
import { includesPetrol, includesSalary, normalizeCostBasis } from '@/lib/calculations';
import { ctcInputFromRupees, parseNumber, rupeesFromCtcInput } from '@/lib/format';
import type { BubbleTime, CostBasis, Vehicle } from '@/lib/types';

export default function SettingsScreen() {
  const { profile } = useApp();
  const [saved, setSaved] = useState(false);
  // The setup screen can change the profile while this tab stays mounted, so start over from the new values.
  return <SettingsForm key={JSON.stringify(profile)} saved={saved} onSaved={() => setSaved(true)} />;
}

function SettingsForm({ saved, onSaved }: { saved: boolean; onSaved: () => void }) {
  const { profile, updateProfile, resetAll } = useApp();
  const theme = useTheme();
  const [vehicle, setVehicle] = useState<Vehicle>(profile.vehicle);
  const [name, setName] = useState(profile.name ?? '');
  const [fuel, setFuel] = useState(String(profile.fuelPrice));
  const [days, setDays] = useState(String(profile.workingDaysPerYear));
  const [ctc, setCtc] = useState(ctcInputFromRupees(profile.annualCtc));
  const [costBasis, setCostBasis] = useState<CostBasis>(normalizeCostBasis(profile.costBasis));
  const [bubbleOn, setBubbleOn] = useState(profile.bubbleOn);
  const [bubbleTime, setBubbleTime] = useState<BubbleTime>(profile.bubbleTime);

  const next = {
    ...profile,
    name: name.trim() || undefined,
    vehicle,
    fuelPrice: parseNumber(fuel) || profile.fuelPrice,
    workingDaysPerYear: parseNumber(days) || profile.workingDaysPerYear,
    // An emptied field removes the salary. Anything unreadable keeps the old one.
    annualCtc: ctc.trim() ? rupeesFromCtcInput(ctc) || profile.annualCtc : 0,
    costBasis,
    bubbleOn,
    bubbleTime,
  };
  const changed =
    next.name !== profile.name ||
    next.vehicle !== profile.vehicle ||
    next.fuelPrice !== profile.fuelPrice ||
    next.workingDaysPerYear !== profile.workingDaysPerYear ||
    next.annualCtc !== profile.annualCtc ||
    next.costBasis !== normalizeCostBasis(profile.costBasis) ||
    next.bubbleOn !== profile.bubbleOn ||
    next.bubbleTime !== profile.bubbleTime;

  const save = async () => {
    await updateProfile(next);
    onSaved();
  };

  const clear = () => {
    Alert.alert('Clear all data?', 'This removes rides and settings from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          void resetAll().then(() => router.replace('/onboarding'));
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <Screen
        tabBar
        footer={changed ? <Button label="Save changes" onPress={() => void save()} /> : null}>
        <View>
          <ThemedText type="display">Settings</ThemedText>
          <ThemedText themeColor="textSecondary">Used for new rides. Recorded rides keep their price.</ThemedText>
        </View>

        <View style={[styles.section, { borderColor: theme.rule }]}>
          <ThemedText type="subtitle">My bill</ThemedText>
          <Field
            label="Name on the bill"
            value={name}
            onChangeText={setName}
            placeholder={Copy.defaultFrom}
            autoCapitalize="words"
          />
          <CostBasisPicker value={costBasis} onChange={setCostBasis} />
          {includesSalary(costBasis) ? (
            <>
              <Field
                inline
                label="Salary, CTC"
                unit="LPA"
                value={ctc}
                onChangeText={setCtc}
                keyboardType="decimal-pad"
                hint={next.annualCtc > 0 ? undefined : Copy.defaultCtcNote}
              />
              <Field
                inline
                label="Working days"
                unit="a year"
                value={days}
                onChangeText={setDays}
                keyboardType="number-pad"
              />
            </>
          ) : null}
        </View>

        {includesPetrol(costBasis) ? (
          <View style={[styles.section, { borderColor: theme.rule }]}>
            <ThemedText type="subtitle">My ride</ThemedText>
            <VehiclePicker value={vehicle} onChange={setVehicle} />
            <Field
              inline
              label="Fuel price"
              unit="₹ / L"
              value={fuel}
              onChangeText={setFuel}
              keyboardType="decimal-pad"
              hint="Set this yourself. It is not today's pump price."
            />
          </View>
        ) : null}

        {Platform.OS === 'web' ? null : (
          <View style={[styles.section, { borderColor: theme.rule }]}>
            <ThemedText type="subtitle">Live meter</ThemedText>
            <BackgroundSettings />
            <BubbleSettings on={bubbleOn} onToggle={setBubbleOn} value={bubbleTime} onChange={setBubbleTime} />
          </View>
        )}

        {saved && !changed ? (
          <ThemedText type="smallBold" themeColor="signal" accessibilityLiveRegion="polite">
            Saved on this phone.
          </ThemedText>
        ) : null}

        <View style={[styles.section, { borderColor: theme.rule }]}>
          <ThemedText type="subtitle">Privacy</ThemedText>
          <ThemedText themeColor="textSecondary">{Copy.privacy}</ThemedText>
        </View>

        <View style={[styles.section, { borderColor: theme.rule }]}>
          <ThemedText type="subtitle">About</ThemedText>
          <ThemedText themeColor="textSecondary">
            {Copy.appName} is a satirical civic app. It is not a real invoice, not a government service, and
            it does not send anything to any authority unless you share it yourself.
          </ThemedText>
          <ThemedText themeColor="textSecondary">{Copy.disclaimer}</ThemedText>
          <ExternalLink href="https://www.openstreetmap.org/copyright">
            <ThemedText style={styles.credit}>{Copy.mapCredit}</ThemedText>
          </ExternalLink>
        </View>

        <Button label="Clear all data" variant="danger" onPress={clear} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  credit: {
    textDecorationLine: 'underline',
  },
  section: {
    gap: Spacing.two + 4,
    borderTopWidth: 1.5,
    paddingTop: Spacing.three,
  },
});
