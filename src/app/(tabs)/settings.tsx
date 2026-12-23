import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { CostBasisPicker } from '@/components/cost-basis-picker';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { VehiclePicker } from '@/components/vehicle-picker';
import { Copy, VEHICLE_DEFAULTS } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useTheme } from '@/hooks/use-theme';
import { normalizeCostBasis } from '@/lib/calculations';
import { ctcInputFromRupees, parseNumber, rupeesFromCtcInput } from '@/lib/format';
import type { CostBasis, Vehicle } from '@/lib/types';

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
  const [ridesPerWeek, setRidesPerWeek] = useState(String(profile.ridesPerWeek));
  const [fuel, setFuel] = useState(String(profile.fuelPrice));
  const [mileage, setMileage] = useState(String(profile.mileageKmPerLitre));
  const [days, setDays] = useState(String(profile.workingDaysPerYear));
  const [ctc, setCtc] = useState(ctcInputFromRupees(profile.annualCtc));
  const [costBasis, setCostBasis] = useState<CostBasis>(normalizeCostBasis(profile.costBasis));

  const next = {
    ...profile,
    name: name.trim() || undefined,
    vehicle,
    ridesPerWeek: parseNumber(ridesPerWeek) || profile.ridesPerWeek,
    fuelPrice: parseNumber(fuel) || profile.fuelPrice,
    mileageKmPerLitre: parseNumber(mileage) || profile.mileageKmPerLitre,
    workingDaysPerYear: parseNumber(days) || profile.workingDaysPerYear,
    annualCtc: rupeesFromCtcInput(ctc) || profile.annualCtc,
    costBasis,
  };
  const changed =
    next.name !== profile.name ||
    next.vehicle !== profile.vehicle ||
    next.ridesPerWeek !== profile.ridesPerWeek ||
    next.fuelPrice !== profile.fuelPrice ||
    next.mileageKmPerLitre !== profile.mileageKmPerLitre ||
    next.workingDaysPerYear !== profile.workingDaysPerYear ||
    next.annualCtc !== profile.annualCtc ||
    next.costBasis !== normalizeCostBasis(profile.costBasis);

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

        <CostBasisPicker value={costBasis} onChange={setCostBasis} />
        <VehiclePicker
          value={vehicle}
          onChange={(value) => {
            setVehicle(value);
            setMileage(String(VEHICLE_DEFAULTS[value].mileage));
          }}
        />

        <Field
          label="Name on the bill"
          value={name}
          onChangeText={setName}
          placeholder={Copy.defaultFrom}
          autoCapitalize="words"
        />

        <View style={styles.fields}>
          <Field inline label="Salary, CTC" unit="LPA" value={ctc} onChangeText={setCtc} keyboardType="decimal-pad" />
          <Field
            inline
            label="Fuel price"
            unit="₹ / L"
            value={fuel}
            onChangeText={setFuel}
            keyboardType="decimal-pad"
          />
          <Field
            inline
            label="Mileage"
            unit="km / L"
            value={mileage}
            onChangeText={setMileage}
            keyboardType="decimal-pad"
          />
          <Field
            inline
            label="Working days"
            unit="a year"
            value={days}
            onChangeText={setDays}
            keyboardType="number-pad"
          />
          <Field
            inline
            label="Rides"
            unit="a week"
            value={ridesPerWeek}
            onChangeText={setRidesPerWeek}
            keyboardType="number-pad"
          />
          <ThemedText type="small" themeColor="textSecondary">
            Set the fuel price yourself. It is not today&apos;s pump price.
          </ThemedText>
          {saved && !changed ? (
            <ThemedText type="smallBold" themeColor="signal" accessibilityLiveRegion="polite">
              Saved on this phone.
            </ThemedText>
          ) : null}
        </View>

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
        </View>

        <Button label="Clear all data" variant="danger" onPress={clear} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fields: {
    gap: Spacing.two + 4,
  },
  section: {
    gap: Spacing.two,
    borderTopWidth: 1.5,
    paddingTop: Spacing.three,
  },
});
