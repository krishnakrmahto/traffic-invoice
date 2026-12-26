import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { GPS_SAMPLE_MS } from '@/constants/copy';
import { RIDE_LOCATION_TASK, sampleFromLocation } from '@/lib/ride-location-task';
import {
  applySamplesToActiveSession,
  setRideSessionBackgroundTracking,
} from '@/lib/ride-session-store';

const LOCATION_UPDATES: Location.LocationTaskOptions = {
  accuracy: Location.Accuracy.High,
  timeInterval: GPS_SAMPLE_MS,
  distanceInterval: 0,
  activityType: Location.ActivityType.AutomotiveNavigation,
  pausesUpdatesAutomatically: false,
  showsBackgroundLocationIndicator: true,
  foregroundService: {
    notificationTitle: 'Traffic Bill ride is on',
    notificationBody: 'You can use Maps. Stuck time is billed unless you pause.',
    notificationColor: '#B42318',
    killServiceOnDestroy: true,
  },
};

export async function startBackgroundRideTracking(): Promise<boolean> {
  if (Platform.OS === 'web') {
    await setRideSessionBackgroundTracking(false);
    return false;
  }

  try {
    const [backgroundAvailable, taskManagerAvailable] = await Promise.all([
      Location.isBackgroundLocationAvailableAsync(),
      TaskManager.isAvailableAsync(),
    ]);
    if (!backgroundAvailable || !taskManagerAvailable) {
      await setRideSessionBackgroundTracking(false);
      return false;
    }

    const started = await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK);
    if (!started) {
      await Location.startLocationUpdatesAsync(RIDE_LOCATION_TASK, LOCATION_UPDATES);
    }
    await setRideSessionBackgroundTracking(true);
    return true;
  } catch {
    await setRideSessionBackgroundTracking(false);
    return false;
  }
}

export async function stopRideTracking(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    const started = await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK);
    if (started) {
      await Location.stopLocationUpdatesAsync(RIDE_LOCATION_TASK);
    }
  } catch {
    // The ride can still end if the OS already stopped updates.
  }
  await setRideSessionBackgroundTracking(false);
}

export async function watchForegroundRide(
  onSample: () => void,
): Promise<Location.LocationSubscription> {
  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: GPS_SAMPLE_MS,
      distanceInterval: 0,
    },
    (location) => {
      void applySamplesToActiveSession([sampleFromLocation(location)]).then(onSample);
    },
  );
}
