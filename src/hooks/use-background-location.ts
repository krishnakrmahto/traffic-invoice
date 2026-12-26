import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

/** Whether the meter may run behind other apps. Checked again whenever the user comes back from phone settings. */
export function useBackgroundLocation() {
  const supported = Platform.OS !== 'web';
  const [allowed, setAllowed] = useState(true);

  useEffect(() => {
    if (!supported) {
      return;
    }
    const check = () => void Location.getBackgroundPermissionsAsync().then(({ granted }) => setAllowed(granted));
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        check();
      }
    });
    return () => subscription.remove();
  }, [supported]);

  // Phones only ask for this after location during use, and stop asking once it has been refused.
  const ask = async () => {
    const during = await Location.requestForegroundPermissionsAsync();
    const always = during.granted ? await Location.requestBackgroundPermissionsAsync() : during;
    setAllowed(during.granted && always.granted);
    if (!always.granted && !always.canAskAgain) {
      await Linking.openSettings();
    }
  };

  return { supported, allowed, ask: () => void ask() };
}
