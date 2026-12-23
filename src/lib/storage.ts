import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_FUEL_PRICE,
  DEFAULT_RIDES_PER_WEEK,
  DEFAULT_WORKING_DAYS,
  DEFAULT_WORKING_HOURS,
  VEHICLE_DEFAULTS,
} from '@/constants/copy';
import { normalizeCostBasis } from '@/lib/calculations';
import type { Place, Profile, Ride } from '@/lib/types';

const KEYS = {
  profile: 'trafficbill.profile',
  /** No longer written. Kept so clearing data also removes bills saved by older versions. */
  invoices: 'trafficbill.invoices',
  rides: 'trafficbill.rides',
  onboarding: 'trafficbill.onboardingDone',
  activeRide: 'trafficbill.activeRide',
  places: 'trafficbill.places',
} as const;

export const DEFAULT_PROFILE: Profile = {
  annualCtc: 0,
  vehicle: 'two_wheeler',
  mileageKmPerLitre: VEHICLE_DEFAULTS.two_wheeler.mileage,
  fuelPrice: DEFAULT_FUEL_PRICE,
  workingHoursPerDay: DEFAULT_WORKING_HOURS,
  workingDaysPerYear: DEFAULT_WORKING_DAYS,
  costBasis: 'both',
  ridesPerWeek: DEFAULT_RIDES_PER_WEEK,
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadOnboardingDone(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.onboarding)) === '1';
}

export async function saveOnboardingDone(): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboarding, '1');
}

export async function loadProfile(): Promise<Profile> {
  const stored = await readJson<Partial<Profile>>(KEYS.profile, {});
  return { ...DEFAULT_PROFILE, ...stored, costBasis: normalizeCostBasis(stored.costBasis) };
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export async function loadRides(): Promise<Ride[]> {
  return readJson<Ride[]>(KEYS.rides, []);
}

export async function saveRides(rides: Ride[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.rides, JSON.stringify(rides));
}

export async function loadPlaces(): Promise<Place[]> {
  return readJson<Place[]>(KEYS.places, []);
}

export async function savePlaces(places: Place[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.places, JSON.stringify(places));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.profile,
    KEYS.invoices,
    KEYS.rides,
    KEYS.onboarding,
    KEYS.activeRide,
    KEYS.places,
  ]);
}
