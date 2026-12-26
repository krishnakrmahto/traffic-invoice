import { coversSpot, haversineMeters, MAP_JUNCTIONS, savedStopsOf, SEEDED_JUNCTIONS } from '@/lib/junctions';
import { longestStopFields } from '@/lib/stops';
import type { Place, Ride, Stop } from '@/lib/types';

const SUGGEST_WITHIN_M = 3_000;
const MAX_SUGGESTIONS = 3;
/** Close enough to be the very spot a place was named from. */
const SAME_SPOT_M = 50;

/** Names worth offering as one tap, nearest first. Queues often start well before the junction itself. */
export function suggestNames(stop: Stop, places: Place[]): string[] {
  const { lat, lng } = stop;
  if (lat == null || lng == null) {
    return [];
  }
  const nearby = [...places, ...SEEDED_JUNCTIONS, ...MAP_JUNCTIONS]
    .map((place) => ({ name: place.name, distanceM: haversineMeters(lat, lng, place.lat, place.lng) }))
    .filter((place) => place.distanceM <= SUGGEST_WITHIN_M && place.name !== stop.name)
    .sort((a, b) => a.distanceM - b.distanceM)
    .map((place) => place.name);
  return [...new Set(nearby)].slice(0, MAX_SUGGESTIONS);
}

/** Uses the spelling already known, so "silk board" lands on the Silk Board line of the bill. */
function knownSpelling(name: string, places: Place[]): string {
  const cleaned = name.trim().replace(/\s+/g, ' ');
  const match = [...SEEDED_JUNCTIONS, ...places, ...MAP_JUNCTIONS].find(
    (place) => place.name.toLowerCase() === cleaned.toLowerCase(),
  );
  return match?.name ?? cleaned;
}

/** Joins stops that now share a name. The first one keeps its position. */
function mergeStops(stops: Stop[]): Stop[] {
  const merged: Stop[] = [];
  for (const stop of stops) {
    const index = stop.name ? merged.findIndex((item) => item.name === stop.name) : -1;
    if (index < 0) {
      merged.push(stop);
    } else {
      const into = merged[index];
      merged[index] = { ...into, stuckSeconds: into.stuckSeconds + stop.stuckSeconds };
    }
  }
  return merged.sort((a, b) => b.stuckSeconds - a.stuckSeconds);
}

/** Names one stop of a ride, and remembers it for past and future rides. */
export function nameSpot(
  ride: Ride,
  stop: Stop,
  name: string,
  rides: Ride[],
  places: Place[],
): { rides: Ride[]; places: Place[] } {
  const { lat, lng } = stop;
  const nextName = knownSpelling(name, places);
  if (lat == null || lng == null || !nextName) {
    return { rides, places };
  }

  const isHere = (place: Place) => haversineMeters(lat, lng, place.lat, place.lng) <= SAME_SPOT_M;
  // Renaming from the spot a place was made at fixes the name everywhere. From further away it is a new place.
  const renamed = places.some((place) => place.name === stop.name && isHere(place)) ? stop.name : undefined;

  // Not compared by name, because a name from the map is shown but never saved.
  const isTarget = (item: Ride, candidate: Stop) =>
    item.id === ride.id && candidate.lat === lat && candidate.lng === lng;
  const isAffected = (item: Ride, candidate: Stop) =>
    isTarget(item, candidate) ||
    (renamed != null && candidate.name === renamed) ||
    (!candidate.name &&
      candidate.lat != null &&
      candidate.lng != null &&
      coversSpot(haversineMeters(lat, lng, candidate.lat, candidate.lng), candidate.lat, candidate.lng));

  return {
    places: [
      { name: nextName, lat, lng },
      ...places
        .filter((place) => !isHere(place))
        .map((place) => (place.name === renamed ? { ...place, name: nextName } : place)),
    ],
    rides: rides.map((item) => {
      const current = savedStopsOf(item);
      if (!current.some((candidate) => isAffected(item, candidate))) {
        return item;
      }
      const targetFirst = [...current].sort(
        (a, b) => Number(isTarget(item, b)) - Number(isTarget(item, a)),
      );
      const stops = mergeStops(
        targetFirst.map((candidate) =>
          isAffected(item, candidate) ? { ...candidate, name: nextName } : candidate,
        ),
      );
      return { ...item, stops, ...longestStopFields(stops, item.stuckSeconds) };
    }),
  };
}
