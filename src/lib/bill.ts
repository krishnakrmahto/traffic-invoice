import { comparisonLine } from '@/lib/calculations';
import { UNNAMED_STRETCH } from '@/lib/junctions';
import { splitRide } from '@/lib/stops';
import type { Ride } from '@/lib/types';

export type BillLine = {
  /** Missing for time lost away from any named place. */
  junctionName?: string;
  rides: number;
  stuckSeconds: number;
  rupees: number;
};

export type Bill = {
  /** The newest ride, which numbers and dates the bill. */
  latest: Ride;
  firstRideAt: string;
  rides: number;
  stuckSeconds: number;
  fuelLitres: number;
  totalInr: number;
  workingDaysLost: number;
  /** Missing when nothing has been lost yet. */
  comparison?: string;
  /** One line per junction, costliest first. */
  lines: BillLine[];
};

const WEEKS_PER_YEAR = 52;

/** Everything recorded so far. Each ride keeps the price it had when it ended. */
export function billFromRides(rides: Ride[], workingHoursPerDay: number): Bill | null {
  if (rides.length === 0) {
    return null;
  }

  const byJunction = new Map<string, BillLine>();
  let latest = rides[0];
  let first = rides[0];
  let stuckSeconds = 0;
  let fuelLitres = 0;
  let totalInr = 0;

  for (const ride of rides) {
    latest = ride.endedAt > latest.endedAt ? ride : latest;
    first = ride.endedAt < first.endedAt ? ride : first;
    stuckSeconds += ride.stuckSeconds;
    fuelLitres += ride.fuelLitres;
    totalInr += ride.rupeesLost;

    const counted = new Set<string>();
    for (const part of splitRide(ride)) {
      const name = part.stop?.name ?? UNNAMED_STRETCH;
      const line = byJunction.get(name) ?? {
        junctionName: part.stop?.name,
        rides: 0,
        stuckSeconds: 0,
        rupees: 0,
      };
      line.rides += counted.has(name) ? 0 : 1;
      line.stuckSeconds += part.stuckSeconds;
      line.rupees += part.rupees;
      counted.add(name);
      byJunction.set(name, line);
    }
  }

  return {
    latest,
    firstRideAt: first.endedAt,
    rides: rides.length,
    stuckSeconds,
    fuelLitres,
    totalInr,
    workingDaysLost: stuckSeconds / 3600 / workingHoursPerDay,
    comparison: totalInr > 0 ? comparisonLine(totalInr) : undefined,
    lines: [...byJunction.values()].sort((a, b) => b.rupees - a.rupees),
  };
}

/** What a year costs if every ride is like the average so far. Rounded, because it is a guess. */
export function yearlyPace(bill: Bill, ridesPerWeek: number): number {
  const year = (bill.totalInr / bill.rides) * ridesPerWeek * WEEKS_PER_YEAR;
  const step = year >= 10_000 ? 1_000 : 100;
  return Math.round(year / step) * step;
}
