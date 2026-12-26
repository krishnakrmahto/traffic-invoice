import { Copy, JUNCTION_MATCH_M } from '@/constants/copy';
import { haversineMeters, nearestJunction, stopsOf, UNNAMED_STRETCH } from '@/lib/junctions';
import { measuredSeconds } from '@/lib/ride-meter';
import type { RideSessionSample } from '@/lib/ride-session';
import type { Place, Ride, Stop } from '@/lib/types';

/** Shorter than this is a red light, not a place worth its own line. It is billed under other roads. */
const MIN_STOP_SECONDS = 60;
/** Only ask about a stop long enough to be remembered. */
const ASK_FROM_SECONDS = 120;

type OpenStop = {
  name?: string;
  /** Where it began. Unnamed stops gather around this point. */
  anchor: { lat: number; lng: number };
  at: number;
  stuckSeconds: number;
  /** Sums weighted by stuck time, for the middle of the stop. */
  latSeconds: number;
  lngSeconds: number;
};

/** Every place a ride was stuck, longest first. Stop and go around one place counts as one stop. */
export function stopsFromSamples(samples: RideSessionSample[], places: Place[]): Stop[] {
  const stops: OpenStop[] = [];

  samples.forEach(({ sample, stuck, afterPause }, index) => {
    const previous = afterPause ? undefined : samples[index - 1];
    const seconds = previous ? measuredSeconds(sample, previous.sample) : 0;
    if (!stuck || !previous || seconds <= 0) {
      return;
    }
    const { latitude: lat, longitude: lng } = sample;
    const name = nearestJunction(lat, lng, places)?.name;
    let stop = stops.find((item) =>
      name
        ? item.name === name
        : !item.name && haversineMeters(lat, lng, item.anchor.lat, item.anchor.lng) <= JUNCTION_MATCH_M,
    );
    if (!stop) {
      stop = {
        name,
        anchor: { lat, lng },
        at: previous.sample.timestamp,
        stuckSeconds: 0,
        latSeconds: 0,
        lngSeconds: 0,
      };
      stops.push(stop);
    }
    stop.stuckSeconds += seconds;
    stop.latSeconds += lat * seconds;
    stop.lngSeconds += lng * seconds;
  });

  return stops
    .filter((stop) => stop.stuckSeconds >= MIN_STOP_SECONDS)
    .sort((a, b) => b.stuckSeconds - a.stuckSeconds)
    .map((stop) => ({
      name: stop.name,
      lat: stop.latSeconds / stop.stuckSeconds,
      lng: stop.lngSeconds / stop.stuckSeconds,
      at: new Date(stop.at).toISOString(),
      stuckSeconds: stop.stuckSeconds,
    }));
}

/** The fields that describe a ride by its longest stop. */
export function longestStopFields(
  stops: Stop[],
  stuckSeconds: number,
): Pick<Ride, 'junctionName' | 'lat' | 'lng' | 'slowestAt'> {
  const longest = stops[0];
  return {
    junctionName: longest?.name ?? (stuckSeconds > 0 ? UNNAMED_STRETCH : undefined),
    lat: longest?.lat,
    lng: longest?.lng,
    slowestAt: longest?.at,
  };
}

export type RidePart = {
  /** Missing for the short stops billed together. */
  stop?: Stop;
  stuckSeconds: number;
  rupees: number;
};

/** Splits a ride's cost by stuck time. Whole rupees that always add up to the ride's own total. */
export function splitRide(ride: Ride): RidePart[] {
  const stops = stopsOf(ride).filter((stop) => stop.stuckSeconds > 0);
  const rest = ride.stuckSeconds - stops.reduce((total, stop) => total + stop.stuckSeconds, 0);
  const pieces: { stop?: Stop; stuckSeconds: number }[] = stops.map((stop) => ({
    stop,
    stuckSeconds: stop.stuckSeconds,
  }));
  if (rest >= 1) {
    pieces.push({ stuckSeconds: rest });
  }

  const seconds = pieces.reduce((total, piece) => total + piece.stuckSeconds, 0);
  const parts = pieces.map((piece) => {
    const exact = (ride.rupeesLost * piece.stuckSeconds) / seconds;
    return { ...piece, rupees: Math.floor(exact), fraction: exact - Math.floor(exact) };
  });
  const missing = ride.rupeesLost - parts.reduce((total, part) => total + part.rupees, 0);
  [...parts]
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, missing)
    .forEach((part) => {
      part.rupees += 1;
    });

  return parts.map(({ stop, stuckSeconds, rupees }) => ({ stop, stuckSeconds, rupees }));
}

/** The longest stop without a name, if it was long enough to ask about. */
export function stopToName(ride: Ride): Stop | undefined {
  return stopsOf(ride)
    .filter(
      (stop) => !stop.name && stop.lat != null && stop.lng != null && stop.stuckSeconds >= ASK_FROM_SECONDS,
    )
    .sort((a, b) => b.stuckSeconds - a.stuckSeconds)[0];
}

/** One line for a whole ride: its longest named stop, and how many other places there were. */
export function rideTitle(ride: Ride): string {
  if (ride.noGps) {
    return Copy.noGpsRide;
  }
  if (ride.stuckSeconds === 0) {
    return Copy.clearRide;
  }
  const stops = stopsOf(ride);
  const name = stops.find((stop) => stop.name)?.name ?? UNNAMED_STRETCH;
  return stops.length > 1 ? `${name} + ${stops.length - 1} more` : name;
}
