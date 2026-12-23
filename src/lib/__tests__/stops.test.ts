import { billFromRides } from '@/lib/bill';
import { rankJunctions } from '@/lib/junctions';
import type { RideSessionSample } from '@/lib/ride-session';
import { longestStopFields, rideTitle, splitRide, stopsFromSamples, stopToName } from '@/lib/stops';
import type { Ride } from '@/lib/types';

const SILK_BOARD = { lat: 12.9172, lng: 77.6228 };
const HEBBAL = { lat: 13.0358, lng: 77.597 };
const KENGERI = { lat: 12.8, lng: 77.5 };
const START = Date.parse('2026-12-01T03:30:00.000Z');

type Leg = { lat: number; lng: number; seconds: number; stuck: boolean };

/** A sample every 3 seconds, as the tracker records them. */
function drive(legs: Leg[]): RideSessionSample[] {
  let timestamp = START;
  const samples: RideSessionSample[] = [];
  for (const { lat, lng, seconds, stuck } of legs) {
    for (let passed = 0; passed < seconds; passed += 3) {
      samples.push({ stuck, sample: { latitude: lat, longitude: lng, accuracy: 5, speedMps: stuck ? 0 : 10, timestamp } });
      timestamp += 3000;
    }
  }
  return samples;
}

const moving = (seconds: number): Leg => ({ lat: 12.86, lng: 77.55, seconds, stuck: false });

function ride(overrides: Partial<Ride>): Ride {
  return {
    id: 'a',
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds: 1000,
    distanceKm: 10,
    rupeesLost: 100,
    fuelLitres: 0.2,
    ...overrides,
  };
}

describe('stopsFromSamples', () => {
  it('finds every place a ride was stuck, longest first', () => {
    const stops = stopsFromSamples(
      drive([
        moving(30),
        { ...KENGERI, seconds: 180, stuck: true },
        moving(30),
        { ...SILK_BOARD, seconds: 600, stuck: true },
        moving(30),
        { ...HEBBAL, seconds: 300, stuck: true },
      ]),
      [],
    );
    expect(stops.map((stop) => [stop.name, stop.stuckSeconds])).toEqual([
      ['Silk Board', 600],
      ['Hebbal', 300],
      [undefined, 180],
    ]);
    expect(stops[2].lat).toBeCloseTo(KENGERI.lat);
    expect(stops[2].at).toBe('2026-12-01T03:30:27.000Z');
  });

  it('counts stop and go at one place as one stop', () => {
    const crawl = [0, 1, 2, 3].flatMap((step): Leg[] => [
      { lat: KENGERI.lat + step * 0.001, lng: KENGERI.lng, seconds: 60, stuck: true },
      { lat: KENGERI.lat + step * 0.001, lng: KENGERI.lng, seconds: 6, stuck: false },
    ]);
    expect(stopsFromSamples(drive(crawl), [])).toHaveLength(1);
  });

  it('uses named places and leaves out red lights', () => {
    const samples = drive([
      { ...KENGERI, seconds: 120, stuck: true },
      moving(30),
      { ...HEBBAL, seconds: 30, stuck: true },
    ]);
    const stops = stopsFromSamples(samples, [{ name: 'Kengeri', ...KENGERI }]);
    expect(stops.map((stop) => stop.name)).toEqual(['Kengeri']);
  });

  it('describes the ride by its longest stop', () => {
    expect(longestStopFields([], 40).junctionName).toBe('Unnamed stretch');
    expect(longestStopFields([], 0).junctionName).toBeUndefined();
    expect(longestStopFields([{ name: 'Hebbal', ...HEBBAL, stuckSeconds: 90 }], 90)).toMatchObject({
      junctionName: 'Hebbal',
      ...HEBBAL,
    });
  });
});

describe('splitRide', () => {
  const stops = [
    { name: 'Silk Board', ...SILK_BOARD, stuckSeconds: 333 },
    { name: 'Hebbal', ...HEBBAL, stuckSeconds: 333 },
    { ...KENGERI, stuckSeconds: 300 },
  ];

  it('charges each place for its own time and adds up exactly', () => {
    const parts = splitRide(ride({ stops, rupeesLost: 100 }));
    expect(parts.map((part) => part.stuckSeconds)).toEqual([333, 333, 300, 34]);
    expect(parts[3].stop).toBeUndefined();
    for (let rupees = 0; rupees < 200; rupees += 1) {
      const total = splitRide(ride({ stops, rupeesLost: rupees })).reduce((sum, part) => sum + part.rupees, 0);
      expect(total).toBe(rupees);
    }
  });

  it('keeps older rides whole and empty rides empty', () => {
    const old = splitRide(ride({ junctionName: 'Hebbal', ...HEBBAL }));
    expect(old.map((part) => [part.stop?.name, part.rupees])).toEqual([['Hebbal', 100]]);
    expect(splitRide(ride({ stops: [], stuckSeconds: 0, rupeesLost: 0 }))).toEqual([]);
  });

  it('carries through to the bill and the junction board', () => {
    const rides = [ride({ stops, rupeesLost: 100 })];
    const bill = billFromRides(rides, 8);
    expect(bill?.lines.map((line) => [line.junctionName, line.rides])).toEqual(
      expect.arrayContaining([['Silk Board', 1], ['Hebbal', 1], [undefined, 1]]),
    );
    expect(bill?.lines.reduce((sum, line) => sum + line.rupees, 0)).toBe(100);
    expect(rankJunctions(rides).find((item) => item.name === 'Hebbal')?.recordedMinutes).toBeCloseTo(5.55);
  });
});

describe('stopToName', () => {
  it('picks the longest unknown stop, even when a known one was longer', () => {
    const stops = [
      { name: 'Hebbal', ...HEBBAL, stuckSeconds: 900 },
      { ...KENGERI, stuckSeconds: 300 },
      { lat: 12.7, lng: 77.4, stuckSeconds: 150 },
    ];
    expect(stopToName(ride({ stops }))?.stuckSeconds).toBe(300);
  });

  it('does not ask about short stops or known places', () => {
    expect(stopToName(ride({ stops: [{ ...KENGERI, stuckSeconds: 100 }] }))).toBeUndefined();
    expect(stopToName(ride({ junctionName: 'Hebbal', ...HEBBAL }))).toBeUndefined();
  });
});

describe('rideTitle', () => {
  it('leads with the longest named stop and counts the rest', () => {
    const stops = [
      { ...KENGERI, stuckSeconds: 400 },
      { name: 'Hebbal', ...HEBBAL, stuckSeconds: 300 },
    ];
    expect(rideTitle(ride({ stops }))).toBe('Hebbal + 1 more');
    expect(rideTitle(ride({ junctionName: 'Hebbal', ...HEBBAL }))).toBe('Hebbal');
    expect(rideTitle(ride({ stops: [] }))).toBe('Unnamed stretch');
  });
});
