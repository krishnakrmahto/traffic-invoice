import { billFromRides, yearlyPace, type Bill } from '@/lib/bill';
import { billShareCaption } from '@/lib/share-caption';
import type { Ride } from '@/lib/types';

let count = 0;
function ride(overrides: Partial<Ride>): Ride {
  count += 1;
  return {
    id: `ride${count}`,
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds: 1800,
    distanceKm: 10,
    rupeesLost: 300,
    fuelLitres: 0.3,
    ...overrides,
  };
}

describe('billFromRides', () => {
  it('has no bill without rides', () => {
    expect(billFromRides([], 8)).toBeNull();
  });

  it('adds up every ride at the price it was recorded', () => {
    const bill = billFromRides([ride({ rupeesLost: 300 }), ride({ rupeesLost: 450, stuckSeconds: 5400 })], 8);
    expect(bill?.totalInr).toBe(750);
    expect(bill?.stuckSeconds).toBe(7200);
    expect(bill?.fuelLitres).toBeCloseTo(0.6);
    expect(bill?.workingDaysLost).toBeCloseTo(0.25);
  });

  it('groups by junction, costliest first, with unnamed roads together', () => {
    const bill = billFromRides(
      [
        ride({ junctionName: 'Hebbal', rupeesLost: 200 }),
        ride({ junctionName: 'Silk Board', rupeesLost: 300 }),
        ride({ junctionName: 'Silk Board', rupeesLost: 400 }),
        ride({ junctionName: 'Unnamed stretch', rupeesLost: 50 }),
        ride({ rupeesLost: 60 }),
      ],
      8,
    );
    expect(bill?.lines.map((line) => [line.junctionName, line.rides, line.rupees])).toEqual([
      ['Silk Board', 2, 700],
      ['Hebbal', 1, 200],
      [undefined, 2, 110],
    ]);
  });

  it('dates the bill from the first ride to the newest, in any order', () => {
    const bill = billFromRides(
      [
        ride({ endedAt: '2026-12-05T04:00:00.000Z' }),
        ride({ endedAt: '2026-12-09T04:00:00.000Z' }),
        ride({ endedAt: '2026-12-02T04:00:00.000Z' }),
      ],
      8,
    );
    expect(bill?.firstRideAt).toBe('2026-12-02T04:00:00.000Z');
    expect(bill?.latest.endedAt).toBe('2026-12-09T04:00:00.000Z');
  });

  it('compares nothing when no time was lost', () => {
    expect(billFromRides([ride({ rupeesLost: 0, stuckSeconds: 0 })], 8)?.comparison).toBeUndefined();
  });
});

describe('yearlyPace', () => {
  it('multiplies the average ride and rounds it', () => {
    const bill = billFromRides([ride({ rupeesLost: 300 }), ride({ rupeesLost: 401 })], 8) as Bill;
    expect(yearlyPace(bill, 10)).toBe(182_000);
    expect(yearlyPace(bill, 0.5)).toBe(9_100);
  });
});

describe('billShareCaption', () => {
  it('says what the rides cost and carries the disclaimer', () => {
    const one = billFromRides([ride({ rupeesLost: 1234, stuckSeconds: 2700 })], 8) as Bill;
    expect(billShareCaption(one)).toBe(
      "Bengaluru traffic has cost me ₹1,234 so far. That's 45.0 minutes stuck over 1 ride. Pay up. Or fix the roads. Satirical estimate. Not a real government bill.",
    );
  });
});
