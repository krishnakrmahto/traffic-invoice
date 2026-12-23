import { Copy, JUNCTION_MATCH_M } from '@/constants/copy';
import type { JunctionRank, JunctionSeed, Place, Ride, Stop } from '@/lib/types';

export const SEEDED_JUNCTIONS: JunctionSeed[] = [
  { name: 'Silk Board', kannada: 'ಸಿಲ್ಕ್ ಬೋರ್ಡ್', lat: 12.9172, lng: 77.6228, baselineMinutes: 18 },
  { name: 'Marathahalli Bridge', kannada: 'ಮಾರತಹಳ್ಳಿ ಸೇತುವೆ', lat: 12.9562, lng: 77.7011, baselineMinutes: 16 },
  { name: 'Hebbal', kannada: 'ಹೆಬ್ಬಾಳ', lat: 13.0358, lng: 77.597, baselineMinutes: 14 },
  { name: 'KR Puram', kannada: 'ಕೆ.ಆರ್. ಪುರಂ', lat: 13.0075, lng: 77.6959, baselineMinutes: 13 },
  { name: 'Tin Factory', kannada: 'ಟಿನ್ ಫ್ಯಾಕ್ಟರಿ', lat: 12.9966, lng: 77.6693, baselineMinutes: 12 },
  { name: 'Outer Ring Road, Bellandur', kannada: 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ, ಬೆಳ್ಳಂದೂರು', lat: 12.9259, lng: 77.6762, baselineMinutes: 11 },
  { name: 'Sony World Junction', kannada: 'ಸೋನಿ ವರ್ಲ್ಡ್ ಜಂಕ್ಷನ್', lat: 12.9352, lng: 77.6245, baselineMinutes: 10 },
  { name: 'Goraguntepalya', kannada: 'ಗೊರಗುಂಟೆಪಾಳ್ಯ', lat: 13.0284, lng: 77.5407, baselineMinutes: 9 },
  { name: 'Dairy Circle', kannada: 'ಡೈರಿ ವೃತ್ತ', lat: 12.9386, lng: 77.6015, baselineMinutes: 8 },
  { name: 'Mekhri Circle', kannada: 'ಮೇಖ್ರಿ ವೃತ್ತ', lat: 13.0142, lng: 77.583, baselineMinutes: 7 },
];

export const UNNAMED_STRETCH = 'Unnamed stretch';

const EARTH_RADIUS_M = 6_371_000;

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Checks the user's own places as well as the built-in junctions. */
export function nearestJunction(
  lat: number,
  lng: number,
  places: Place[] = [],
): { name: string; distanceM: number } | null {
  let best: { name: string; distanceM: number } | null = null;
  for (const junction of [...places, ...SEEDED_JUNCTIONS]) {
    const distanceM = haversineMeters(lat, lng, junction.lat, junction.lng);
    if (!best || distanceM < best.distanceM) {
      best = { name: junction.name, distanceM };
    }
  }
  if (!best || best.distanceM > JUNCTION_MATCH_M) {
    return null;
  }
  return best;
}

/** Rides saved before stops were recorded count as one stop at their longest one. */
export function stopsOf(ride: Ride): Stop[] {
  if (ride.stops) {
    return ride.stops;
  }
  const name = ride.junctionName === UNNAMED_STRETCH ? undefined : ride.junctionName;
  return name || ride.lat != null
    ? [{ name, lat: ride.lat, lng: ride.lng, at: ride.slowestAt, stuckSeconds: ride.stuckSeconds }]
    : [];
}

export function rankJunctions(rides: Ride[]): JunctionRank[] {
  const recorded = new Map<string, number>();
  for (const stop of rides.flatMap(stopsOf)) {
    if (stop.name) {
      recorded.set(stop.name, (recorded.get(stop.name) ?? 0) + stop.stuckSeconds / 60);
    }
  }

  const named = [...recorded.keys()]
    .filter((name) => !SEEDED_JUNCTIONS.some((junction) => junction.name === name))
    .map((name) => ({ name, baselineMinutes: 0 }));

  return [...SEEDED_JUNCTIONS, ...named].map((junction) => {
    const recordedMinutes = recorded.get(junction.name) ?? 0;
    return {
      name: junction.name,
      recordedMinutes,
      stuckMinutes: junction.baselineMinutes + recordedMinutes,
    };
  }).sort((a, b) => b.stuckMinutes - a.stuckMinutes);
}

/** The junction where recorded rides lost the most time, if any ride has one. */
export function worstRecordedJunction(rides: Ride[]): string | undefined {
  const [worst] = rankJunctions(rides)
    .filter((junction) => junction.recordedMinutes > 0)
    .sort((a, b) => b.recordedMinutes - a.recordedMinutes);
  return worst?.name;
}

/** Falls back to the city when the spot has no name. */
export function junctionSign(name?: string): { text: string; kannada?: string } {
  const junction = SEEDED_JUNCTIONS.find((item) => item.name === name);
  if (junction) {
    return { text: junction.name, kannada: junction.kannada };
  }
  return name && name !== UNNAMED_STRETCH
    ? { text: name }
    : { text: Copy.city, kannada: Copy.cityKannada };
}
