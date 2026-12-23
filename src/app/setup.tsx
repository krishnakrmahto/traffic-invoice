import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { CostBasisPicker } from '@/components/cost-basis-picker';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { VehiclePicker } from '@/components/vehicle-picker';
import { Copy, VEHICLE_DEFAULTS } from '@/constants/copy';
import { useApp } from '@/context/app-context';
import { hourlyRate, includesPetrol, includesSalary, normalizeCostBasis } from '@/lib/calculations';
import { ctcInputFromRupees, formatInr, rupeesFromCtcInput } from '@/lib/format';
import type { CostBasis, Vehicle } from '@/lib/types';

/** The few numbers the meter needs before it can price a stuck minute. */
export default function SetupScreen() {
  const { profile, updateProfile } = useApp();
  const [ctc, setCtc] = useState(ctcInputFromRupees(profile.annualCtc));
  const [vehicle, setVehicle] = useState<Vehicle>(profile.vehicle);
  const [costBasis, setCostBasis] = useState<CostBasis>(normalizeCostBasis(profile.costBasis));

  const needsSalary = includesSalary(costBasis);
  const annualCtc = rupeesFromCtcInput(ctc);

  const goHome = () => router.dismissTo('/(tabs)');

  const save = async () => {
    await updateProfile({
      ...profile,
      annualCtc: annualCtc || profile.annualCtc,
      vehicle,
      mileageKmPerLitre:
        vehicle === profile.vehicle ? profile.mileageKmPerLitre : VEHICLE_DEFAULTS[vehicle].mileage,
      costBasis,
    });
    goHome();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <Screen
        footer={
          <>
            <Button label={Copy.save} disabled={needsSalary && !annualCtc} onPress={() => void save()} />
            <Button label={Copy.skip} variant="ghost" onPress={goHome} />
          </>
        }>
        <ThemedText type="display">{Copy.youStep}</ThemedText>
        <CostBasisPicker value={costBasis} onChange={setCostBasis} />
        {needsSalary ? (
          <Field
            label="Salary, annual CTC"
            unit="LPA"
            value={ctc}
            onChangeText={setCtc}
            keyboardType="decimal-pad"
            placeholder="12"
            hint={
              annualCtc
                ? `₹${formatInr(annualCtc)} a year is ₹${formatInr(hourlyRate(annualCtc, profile.workingDaysPerYear, profile.workingHoursPerDay))} an hour.`
                : 'In lakhs. It stays on this phone.'
            }
          />
        ) : null}
        {includesPetrol(costBasis) ? <VehiclePicker value={vehicle} onChange={setVehicle} /> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
