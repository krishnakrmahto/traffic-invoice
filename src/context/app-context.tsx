import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  DEFAULT_PROFILE,
  clearAllData,
  loadOnboardingDone,
  loadPlaces,
  loadProfile,
  loadRides,
  saveOnboardingDone,
  savePlaces,
  saveProfile,
  saveRides,
} from '@/lib/storage';
import { nameSpot } from '@/lib/places';
import { stopRideTracking } from '@/lib/ride-tracking';
import type { Place, Profile, Ride, Stop } from '@/lib/types';

type AppContextValue = {
  ready: boolean;
  onboardingDone: boolean;
  profile: Profile;
  rides: Ride[];
  /** Stuck spots the user has named. */
  places: Place[];
  completeOnboarding: () => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  upsertRide: (ride: Ride) => Promise<void>;
  deleteRide: (id: string) => Promise<void>;
  nameRideSpot: (ride: Ride, stop: Stop, name: string) => Promise<void>;
  resetAll: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [rides, setRides] = useState<Ride[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const ridesRef = useRef<Ride[]>([]);
  const placesRef = useRef<Place[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [done, storedProfile, storedRides, storedPlaces] = await Promise.all([
        loadOnboardingDone(),
        loadProfile(),
        loadRides(),
        loadPlaces(),
      ]);
      if (cancelled) {
        return;
      }
      setOnboardingDone(done);
      setProfile(storedProfile);
      ridesRef.current = storedRides;
      setRides(storedRides);
      placesRef.current = storedPlaces;
      setPlaces(storedPlaces);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    await saveOnboardingDone();
    setOnboardingDone(true);
  }, []);

  const updateProfile = useCallback(async (next: Profile) => {
    await saveProfile(next);
    setProfile(next);
  }, []);

  const upsertRide = useCallback(async (ride: Ride) => {
    const next = [ride, ...ridesRef.current.filter((item) => item.id !== ride.id)];
    ridesRef.current = next;
    setRides(next);
    await saveRides(next);
  }, []);

  const deleteRide = useCallback(async (id: string) => {
    const next = ridesRef.current.filter((item) => item.id !== id);
    ridesRef.current = next;
    setRides(next);
    await saveRides(next);
  }, []);

  const nameRideSpot = useCallback(async (ride: Ride, stop: Stop, name: string) => {
    const next = nameSpot(ride, stop, name, ridesRef.current, placesRef.current);
    ridesRef.current = next.rides;
    placesRef.current = next.places;
    setRides(next.rides);
    setPlaces(next.places);
    await Promise.all([saveRides(next.rides), savePlaces(next.places)]);
  }, []);

  const resetAll = useCallback(async () => {
    await stopRideTracking();
    await clearAllData();
    ridesRef.current = [];
    placesRef.current = [];
    setOnboardingDone(false);
    setProfile(DEFAULT_PROFILE);
    setRides([]);
    setPlaces([]);
  }, []);

  const value = useMemo(
    () => ({
      ready,
      onboardingDone,
      profile,
      rides,
      places,
      completeOnboarding,
      updateProfile,
      upsertRide,
      deleteRide,
      nameRideSpot,
      resetAll,
    }),
    [
      ready,
      onboardingDone,
      profile,
      rides,
      places,
      completeOnboarding,
      updateProfile,
      upsertRide,
      deleteRide,
      nameRideSpot,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error('useApp must be used within AppProvider');
  }
  return value;
}
