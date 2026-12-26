import { ridesIn, totalIn } from '@/lib/periods';
import type { Ride } from '@/lib/types';

// A Friday. Local times, because a week starts at midnight where the user is.
const NOW = new Date(2026, 11, 25, 23, 0);

function ride(ended: Date, rupeesLost: number): Ride {
  return {
    id: ended.toISOString(),
    startedAt: ended.toISOString(),
    endedAt: ended.toISOString(),
    stuckSeconds: 600,
    distanceKm: 5,
    rupeesLost,
    fuelLitres: 0.1,
  };
}

const rides = [
  ride(new Date(2026, 11, 25, 9, 0), 1),
  ride(new Date(2026, 11, 21, 0, 0), 2),
  ride(new Date(2026, 11, 20, 23, 59), 4),
  ride(new Date(2026, 11, 1, 0, 0), 8),
  ride(new Date(2026, 10, 30, 23, 59), 16),
];

describe('periods', () => {
  it('starts weeks on Monday', () => {
    expect(totalIn(rides, 'week', 0, NOW)).toBe(3);
    expect(totalIn(rides, 'week', 1, NOW)).toBe(4);
    // On a Sunday, the week is still the one that began last Monday.
    expect(totalIn(rides, 'week', 0, new Date(2026, 11, 20, 23, 59))).toBe(4);
  });

  it('follows calendar months, across a new year too', () => {
    expect(totalIn(rides, 'month', 0, NOW)).toBe(15);
    expect(totalIn(rides, 'month', 1, NOW)).toBe(16);
    expect(totalIn(rides, 'month', 1, new Date(2027, 0, 5))).toBe(15);
  });

  it('keeps every ride for all time', () => {
    expect(ridesIn(rides, 'all', 0, NOW)).toHaveLength(5);
  });
});
