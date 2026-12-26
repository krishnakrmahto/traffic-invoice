import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { AppState, Platform } from 'react-native';

import { syncRideBubble } from '@/lib/ride-bubble';
import { applySamplesToActiveSession } from '@/lib/ride-session-store';
import type { GpsSample } from '@/lib/types';

export const RIDE_LOCATION_TASK = 'traffic-bill-ride-location';

export function sampleFromLocation(location: Location.LocationObject): GpsSample {
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
    speedMps: location.coords.speed,
    timestamp: location.timestamp,
  };
}

if (Platform.OS !== 'web') {
  TaskManager.defineTask(RIDE_LOCATION_TASK, async ({ data, error }) => {
    if (error) {
      return;
    }
    const locations = (data as { locations?: Location.LocationObject[] } | undefined)?.locations;
    if (!locations?.length) {
      return;
    }
    await applySamplesToActiveSession(locations.map(sampleFromLocation));
    if (AppState.currentState !== 'active') {
      await syncRideBubble();
    }
  });
}
