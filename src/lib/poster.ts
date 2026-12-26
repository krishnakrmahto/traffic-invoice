import type { Sign } from '@/components/road-sign';
import { Copy } from '@/constants/copy';
import type { Bill } from '@/lib/bill';
import { comparisonLine, includesPetrol, normalizeCostBasis } from '@/lib/calculations';
import { formatDisplayDate, formatInr, formatPeriod, formatRides, formatStuck } from '@/lib/format';
import { isFamousJunction, junctionSign, stopsOf } from '@/lib/junctions';
import { splitRide } from '@/lib/stops';
import type { Ride } from '@/lib/types';

export type PosterLine = { label: string; amount: string };

export type Poster = {
  headline: readonly string[];
  amount: number;
  /** Missing traffic means no stamp and no brake lights. */
  owed: boolean;
  sign: Sign;
  lines: string[];
  /** The same bill as a printed document. */
  invoice: {
    title: string;
    entries: { label: string; value: string }[];
    lines: PosterLine[];
  };
};

type Charge = { name?: string; rupees: number };

const MAX_LINES = 4;

/** One line per place, and always adding up to the total. Without details, only famous junctions keep their name. */
function invoiceLines(charges: Charge[], details: boolean): PosterLine[] {
  const byName = new Map<string, number>();
  for (const { name, rupees } of charges) {
    const label = name && (details || isFamousJunction(name)) ? name : Copy.otherRoads;
    byName.set(label, (byName.get(label) ?? 0) + rupees);
  }
  const sorted = [...byName].sort((a, b) => b[1] - a[1]);
  const shown = sorted.length > MAX_LINES ? sorted.slice(0, MAX_LINES - 1) : sorted;
  const rest = sorted.slice(shown.length);
  const lines = shown.map(([label, rupees]) => ({ label, amount: `₹${formatInr(rupees)}` }));
  return rest.length > 0
    ? [...lines, { label: `${rest.length} more places`, amount: `₹${formatInr(rest.reduce((sum, [, rupees]) => sum + rupees, 0))}` }]
    : lines;
}

const signFor = (name: string | undefined, details: boolean) =>
  junctionSign(details || isFamousJunction(name) ? name : undefined);

const burned = (litres: number) => `${litres.toFixed(2)} litres burned going nowhere`;

export function billPoster(bill: Bill, worstJunction: string | undefined, from: string | undefined, details: boolean): Poster {
  return {
    headline: Copy.owedHeadline,
    amount: bill.totalInr,
    owed: bill.totalInr > 0,
    sign: signFor(worstJunction, details),
    lines: [
      ...(details ? [`${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}`] : []),
      ...(details && bill.workingDaysLost >= 1 ? [`${bill.workingDaysLost.toFixed(1)} working days of my life`] : []),
      ...(details && bill.fuelLitres > 0 ? [burned(bill.fuelLitres)] : []),
      ...(bill.comparison ? [`That is ${bill.comparison}`] : []),
    ],
    invoice: {
      title: 'Invoice',
      entries: [
        { label: 'Billed to', value: Copy.billedTo },
        { label: 'From', value: from || Copy.defaultFrom },
        { label: 'Period', value: formatPeriod(bill.firstRideAt, bill.latest.endedAt) },
        ...(details ? [{ label: 'Stuck', value: formatStuck(bill.stuckSeconds) }] : []),
      ],
      lines: invoiceLines(bill.lines.map((line) => ({ name: line.junctionName, rupees: line.rupees })), details),
    },
  };
}

export function ridePoster(ride: Ride, from: string | undefined, details: boolean): Poster {
  const stops = stopsOf(ride);
  const owed = ride.rupeesLost > 0;
  const petrol = includesPetrol(normalizeCostBasis(ride.costBasis));
  return {
    headline: owed ? Copy.rideHeadline : Copy.clearHeadline,
    amount: ride.rupeesLost,
    owed,
    sign: signFor(stops[0]?.name, details),
    lines: owed
      ? [
          ...(details ? [`${formatStuck(ride.stuckSeconds)} stuck${stops.length > 1 ? ` in ${stops.length} places` : ''}`] : []),
          ...(details && petrol ? [burned(ride.fuelLitres)] : []),
          `That is ${comparisonLine(ride.rupeesLost)}`,
        ]
      : [Copy.clearRideNote],
    invoice: {
      title: 'Ride receipt',
      entries: [
        { label: 'Billed to', value: Copy.billedTo },
        { label: 'From', value: from || Copy.defaultFrom },
        { label: 'Date', value: formatDisplayDate(ride.endedAt) },
        ...(details ? [{ label: 'Stuck', value: formatStuck(ride.stuckSeconds) }] : []),
      ],
      lines: invoiceLines(splitRide(ride).map(({ stop, rupees }) => ({ name: stop?.name, rupees })), details),
    },
  };
}
