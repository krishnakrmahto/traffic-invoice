import { billFromRides, type Bill } from '@/lib/bill';
import { billShareCaption, rideShareCaption } from '@/lib/share-caption';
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

  it('splits petrol from time, unless an older ride mixed them', () => {
    const rides = [
      ride({ rupeesLost: 300, fuelRupees: 30, costBasis: 'both' }),
      ride({ rupeesLost: 40, costBasis: 'petrol' }),
      ride({ rupeesLost: 200, costBasis: 'salary' }),
    ];
    expect(billFromRides(rides, 8)).toMatchObject({ totalInr: 540, fuelInr: 70 });
    expect(billFromRides(rides, 8)?.fuelLitres).toBeCloseTo(0.6);
    expect(billFromRides([...rides, ride({ costBasis: 'both' })], 8)?.fuelInr).toBeUndefined();
  });

  it('leaves out rides that never had GPS', () => {
    const blind = ride({ noGps: true, stuckSeconds: 0, rupeesLost: 0 });
    expect(billFromRides([blind], 8)).toBeNull();
    expect(billFromRides([blind, ride({})], 8)?.rides).toBe(1);
  });

  it('compares nothing when no time was lost', () => {
    expect(billFromRides([ride({ rupeesLost: 0, stuckSeconds: 0 })], 8)?.comparison).toBeUndefined();
  });
});

describe('share captions', () => {
  const one = billFromRides([ride({ rupeesLost: 1234, stuckSeconds: 2700 })], 8) as Bill;

  it('leaves time out unless asked, because time and amount give away the salary', () => {
    expect(billShareCaption(one, 'all', false)).toBe(
      'Bengaluru traffic has cost me ₹1,234 so far. That is about 4 movie tickets. Pay up. Or fix the roads. Satirical estimate. Not a real government bill.',
    );
    expect(billShareCaption(one, 'week', true)).toContain("₹1,234 this week. That's 45 min stuck over 1 ride.");
    expect(rideShareCaption(ride({}), false)).not.toMatch(/\d+ (min|h)\b/);
    expect(rideShareCaption(ride({}), true)).toContain('30 min stuck');
  });

  it('celebrates a clear road', () => {
    expect(rideShareCaption(ride({ rupeesLost: 0, stuckSeconds: 0 }), false)).toMatch(/^Bengaluru behaved today/);
  });
});
