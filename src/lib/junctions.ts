import mapPlaces from '@/constants/bengaluru-places.json';
import {
  Copy,
  JUNCTION_MATCH_M,
  LAYOUT_M,
  MAP_JUNCTION_M,
  OWN_SPOT_M,
  SUBURB_FAR_M,
  SUBURB_M,
} from '@/constants/copy';
import type { JunctionRank, JunctionSeed, Place, Ride, Stop } from '@/lib/types';

export const SEEDED_JUNCTIONS: JunctionSeed[] = [
  { name: 'Silk Board', kannada: 'ಸಿಲ್ಕ್ ಬೋರ್ಡ್', lat: 12.9172, lng: 77.6228 },
  { name: 'Marathahalli Bridge', kannada: 'ಮಾರತಹಳ್ಳಿ ಸೇತುವೆ', lat: 12.9562, lng: 77.7011 },
  { name: 'Hebbal', kannada: 'ಹೆಬ್ಬಾಳ', lat: 13.0358, lng: 77.597 },
  { name: 'KR Puram', kannada: 'ಕೆ.ಆರ್. ಪುರಂ', lat: 13.0075, lng: 77.6959 },
  { name: 'Tin Factory', kannada: 'ಟಿನ್ ಫ್ಯಾಕ್ಟರಿ', lat: 12.9966, lng: 77.6693 },
  { name: 'Outer Ring Road, Bellandur', kannada: 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ, ಬೆಳ್ಳಂದೂರು', lat: 12.9259, lng: 77.6762 },
  { name: 'Sony World Junction', kannada: 'ಸೋನಿ ವರ್ಲ್ಡ್ ಜಂಕ್ಷನ್', lat: 12.9352, lng: 77.6245 },
  { name: 'Goraguntepalya', kannada: 'ಗೊರಗುಂಟೆಪಾಳ್ಯ', lat: 13.0284, lng: 77.5407 },
  { name: 'Dairy Circle', kannada: 'ಡೈರಿ ವೃತ್ತ', lat: 12.9386, lng: 77.6015 },
  { name: 'Mekhri Circle', kannada: 'ಮೇಖ್ರಿ ವೃತ್ತ', lat: 13.0142, lng: 77.583 },
];

export const UNNAMED_STRETCH = 'Unnamed stretch';

const toPlaces = (rows: unknown[][]) => (rows as [string, number, number][]).map(([name, lat, lng]) => ({ name, lat, lng }));

/** From OpenStreetMap, so a spot can be named without sending it anywhere. */
export const MAP_JUNCTIONS: Place[] = toPlaces(mapPlaces.junctions);
const SUBURBS: Place[] = toPlaces(mapPlaces.suburbs);
const LAYOUTS: Place[] = toPlaces(mapPlaces.areas);

/** Further apart than this in latitude alone is out of range of every search on the map. */
const MAX_LAT_GAP = 0.02;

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

function nearest(
  lat: number,
  lng: number,
  places: Place[],
  withinM: number,
): { name: string; distanceM: number } | null {
  let best: { name: string; distanceM: number } | null = null;
  for (const place of places) {
    if (Math.abs(place.lat - lat) > MAX_LAT_GAP) {
      continue;
    }
    const distanceM = haversineMeters(lat, lng, place.lat, place.lng);
    if (distanceM <= withinM && (!best || distanceM < best.distanceM)) {
      best = { name: place.name, distanceM };
    }
  }
  return best;
}

/** Whether a spot the user named also covers another point this far from it. */
export function coversSpot(distanceM: number, lat: number, lng: number): boolean {
  return (
    distanceM <= OWN_SPOT_M ||
    (distanceM <= JUNCTION_MATCH_M && !nearest(lat, lng, MAP_JUNCTIONS, Math.min(distanceM, MAP_JUNCTION_M)))
  );
}

/** A junction on the map, or else the area. "Near" keeps an area from sounding exact. */
export function mapName(lat: number, lng: number): string | undefined {
  const junction = nearest(lat, lng, MAP_JUNCTIONS, MAP_JUNCTION_M);
  if (junction) {
    return junction.name;
  }
  const area =
    nearest(lat, lng, SUBURBS, SUBURB_M) ??
    nearest(lat, lng, LAYOUTS, LAYOUT_M) ??
    nearest(lat, lng, SUBURBS, SUBURB_FAR_M);
  return area ? `Near ${area.name}` : undefined;
}

/** How far a stop was from the junction it is named after. Missing for areas and for names the user chose. */
export function metersAway({ name, lat, lng }: Stop, places: Place[]): number | undefined {
  if (!name || lat == null || lng == null) {
    return undefined;
  }
  const called = (place: Place) => place.name === name;
  if (nearest(lat, lng, places.filter(called), JUNCTION_MATCH_M)) {
    return undefined;
  }
  return nearest(lat, lng, [...SEEDED_JUNCTIONS, ...MAP_JUNCTIONS].filter(called), JUNCTION_MATCH_M)?.distanceM;
}

/** Checks the user's own places as well as the built-in junctions. */
export function nearestJunction(
  lat: number,
  lng: number,
  places: Place[] = [],
): { name: string; distanceM: number } | null {
  const place = nearest(lat, lng, places, JUNCTION_MATCH_M);
  const own = place && coversSpot(place.distanceM, lat, lng) ? place : null;
  const builtIn = nearest(lat, lng, SEEDED_JUNCTIONS, JUNCTION_MATCH_M);
  return own && (!builtIn || own.distanceM <= builtIn.distanceM) ? own : builtIn;
}

/** As saved, so without names from the map. Rides from before stops were recorded count as one stop. */
export function savedStopsOf(ride: Ride): Stop[] {
  if (ride.stops) {
    return ride.stops;
  }
  const name = ride.junctionName === UNNAMED_STRETCH ? undefined : ride.junctionName;
  return name || ride.lat != null
    ? [{ name, lat: ride.lat, lng: ride.lng, at: ride.slowestAt, stuckSeconds: ride.stuckSeconds }]
    : [];
}

const stopsByRide = new WeakMap<Ride, Stop[]>();

/**
 * Every place a ride was stuck, named from the map where neither the user nor the app had a name for it.
 * Map names are never saved, so a better map or a name from the user always replaces them.
 */
export function stopsOf(ride: Ride): Stop[] {
  let stops = stopsByRide.get(ride);
  if (!stops) {
    stops = savedStopsOf(ride).map((stop) =>
      stop.name || stop.lat == null || stop.lng == null ? stop : { ...stop, name: mapName(stop.lat, stop.lng) },
    );
    stopsByRide.set(ride, stops);
  }
  return stops;
}

/** Every named place rides were stuck at, most time first. */
export function rankJunctions(rides: Ride[]): JunctionRank[] {
  const ranks = new Map<string, JunctionRank>();
  for (const ride of rides) {
    const counted = new Set<string>();
    for (const { name, stuckSeconds } of stopsOf(ride)) {
      if (!name || stuckSeconds <= 0) {
        continue;
      }
      const rank = ranks.get(name) ?? { name, stuckMinutes: 0, rides: 0 };
      rank.stuckMinutes += stuckSeconds / 60;
      rank.rides += counted.has(name) ? 0 : 1;
      counted.add(name);
      ranks.set(name, rank);
    }
  }
  return [...ranks.values()].sort((a, b) => b.stuckMinutes - a.stuckMinutes);
}

/** The junction where recorded rides lost the most time, if any ride has one. */
export function worstRecordedJunction(rides: Ride[]): string | undefined {
  return rankJunctions(rides)[0]?.name;
}

/** Junctions everyone knows. Any other name can say where someone lives or works. */
export function isFamousJunction(name?: string): boolean {
  return SEEDED_JUNCTIONS.some((junction) => junction.name === name);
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
