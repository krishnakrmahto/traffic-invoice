import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  applySamplesToSession,
  createRideSession,
  pauseSession,
  resumeSession,
  type RideSession,
} from '@/lib/ride-session';
import type { GpsSample } from '@/lib/types';

export const RIDE_SESSION_KEY = 'trafficbill.activeRide';

let writeQueue: Promise<unknown> = Promise.resolve();

export function withRideSessionLock<T>(work: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(work, work);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function loadRideSession(): Promise<RideSession | null> {
  const raw = await AsyncStorage.getItem(RIDE_SESSION_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as RideSession;
    // A ride started before an update can miss newer fields.
    return parsed?.active ? { ...createRideSession(parsed.startedAt), ...parsed } : null;
  } catch {
    return null;
  }
}

export async function saveRideSession(session: RideSession): Promise<void> {
  await AsyncStorage.setItem(RIDE_SESSION_KEY, JSON.stringify(session));
}

export async function clearRideSession(): Promise<void> {
  await AsyncStorage.removeItem(RIDE_SESSION_KEY);
}

export async function ensureRideSession(): Promise<RideSession> {
  return withRideSessionLock(async () => {
    const existing = await loadRideSession();
    if (existing) {
      return existing;
    }
    const created = createRideSession();
    await saveRideSession(created);
    return created;
  });
}

export async function applySamplesToActiveSession(samples: GpsSample[]): Promise<RideSession | null> {
  if (samples.length === 0) {
    return loadRideSession();
  }
  return withRideSessionLock(async () => {
    const session = await loadRideSession();
    if (!session) {
      return null;
    }
    const next = applySamplesToSession(session, samples);
    if (next !== session) {
      await saveRideSession(next);
    }
    return next;
  });
}

export async function setRideSessionBackgroundTracking(
  backgroundTracking: boolean,
): Promise<RideSession | null> {
  return withRideSessionLock(async () => {
    const session = await loadRideSession();
    if (!session) {
      return null;
    }
    const next = { ...session, backgroundTracking };
    await saveRideSession(next);
    return next;
  });
}

function changeRideSession(change: (session: RideSession) => RideSession): Promise<RideSession | null> {
  return withRideSessionLock(async () => {
    const session = await loadRideSession();
    if (!session) {
      return null;
    }
    const next = change(session);
    await saveRideSession(next);
    return next;
  });
}

export function pauseRideSession(): Promise<RideSession | null> {
  return changeRideSession((session) => pauseSession(session));
}

export function resumeRideSession(): Promise<RideSession | null> {
  return changeRideSession((session) => resumeSession(session));
}
