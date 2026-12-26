import { junctionSign, nearestJunction, rankJunctions, stopsOf, worstRecordedJunction } from '@/lib/junctions';
import { nameSpot as nameStop, suggestNames as suggestForStop } from '@/lib/places';
import type { Place, Ride } from '@/lib/types';

// 0.009 degrees of latitude is about 1 km.
const KM = 0.009;
const IBBLUR = { lat: 12.9215, lng: 77.6655 };
const FAR = { lat: 12.5, lng: 77.5 };

function ride(id: string, overrides: Partial<Ride> = {}): Ride {
  return {
    id,
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds: 600,
    distanceKm: 10,
    rupeesLost: 100,
    fuelLitres: 0.2,
    junctionName: 'Unnamed stretch',
    ...FAR,
    ...overrides,
  };
}

const nameSpot = (item: Ride, name: string, rides: Ride[], places: Place[]) =>
  nameStop(item, stopsOf(item)[0], name, rides, places);
const suggestNames = (item: Ride, places: Place[]) => suggestForStop(stopsOf(item)[0] ?? { stuckSeconds: 0 }, places);

describe('nameSpot', () => {
  it('names the ride and recognises the spot next time', () => {
    const first = ride('a');
    const next = nameSpot(first, '  Kengeri   signal ', [first], []);
    expect(next.rides[0].junctionName).toBe('Kengeri signal');
    expect(nearestJunction(FAR.lat + KM / 2, FAR.lng, next.places)?.name).toBe('Kengeri signal');
    expect(nearestJunction(FAR.lat + KM * 2, FAR.lng, next.places)).toBeNull();
  });

  it('fills in earlier unnamed rides at the same spot and leaves the rest alone', () => {
    const rides = [
      ride('a'),
      ride('near', { lat: FAR.lat + KM / 2 }),
      ride('away', { lat: FAR.lat + KM * 3 }),
      ride('named', { junctionName: 'Hebbal' }),
      ride('no-gps', { lat: undefined, lng: undefined }),
    ];
    const next = nameSpot(rides[0], 'Kengeri', rides, []);
    expect(next.rides.map((item) => item.junctionName)).toEqual([
      'Kengeri',
      'Kengeri',
      'Unnamed stretch',
      'Hebbal',
      'Unnamed stretch',
    ]);
  });

  it('keeps the known spelling so the bill has one line per junction', () => {
    const next = nameSpot(ride('a'), 'silk board', [ride('a')], []);
    expect(next.rides[0].junctionName).toBe('Silk Board');
  });

  it('fixes a typo everywhere when renamed at the spot it was made', () => {
    const rides = [ride('a', { junctionName: 'Kengri' }), ride('b', { junctionName: 'Kengri', lat: FAR.lat + KM / 2 })];
    const next = nameSpot(rides[0], 'Kengeri', rides, [{ name: 'Kengri', ...FAR }]);
    expect(next.rides.map((item) => item.junctionName)).toEqual(['Kengeri', 'Kengeri']);
    expect(next.places).toEqual([{ name: 'Kengeri', ...FAR }]);
  });

  it('adds a separate place when a wrong match is corrected', () => {
    const places: Place[] = [{ name: 'Kengeri', ...FAR }];
    const wrong = ride('b', { junctionName: 'Kengeri', lat: FAR.lat + KM / 2 });
    const next = nameSpot(wrong, 'Metro station', [ride('a', { junctionName: 'Kengeri' }), wrong], places);
    expect(next.rides.map((item) => item.junctionName)).toEqual(['Kengeri', 'Metro station']);
    expect(next.places.map((place) => place.name)).toEqual(['Metro station', 'Kengeri']);
  });

  it('names only the chosen stop, joins stops that end up with one name, and updates the longest', () => {
    const stops = [
      { name: 'Hebbal', lat: 13.0358, lng: 77.597, stuckSeconds: 500 },
      { ...FAR, stuckSeconds: 300 },
      { name: 'Kengeri', lat: FAR.lat + KM, lng: FAR.lng, stuckSeconds: 250 },
    ];
    const item = ride('a', { stops, stuckSeconds: 1050, junctionName: 'Hebbal' });
    const [next] = nameStop(item, stops[1], 'Kengeri', [item], []).rides;
    expect(next.stops?.map((stop) => [stop.name, stop.stuckSeconds])).toEqual([
      ['Kengeri', 550],
      ['Hebbal', 500],
    ]);
    expect(next.junctionName).toBe('Kengeri');
    expect(next.lat).toBe(FAR.lat);
  });

  it('ignores an empty name', () => {
    const rides = [ride('a')];
    expect(nameSpot(rides[0], '   ', rides, [])).toEqual({ rides, places: [] });
  });
});

describe('suggestNames', () => {
  it('offers places nearby, nearest first, without the current name', () => {
    const names = suggestNames(ride('a', IBBLUR), [{ name: 'Ibblur', ...IBBLUR }]);
    expect(names.slice(0, 2)).toEqual(['Ibblur', 'Outer Ring Road, Bellandur']);
    expect(suggestNames(ride('a', { ...IBBLUR, junctionName: 'Ibblur' }), [{ name: 'Ibblur', ...IBBLUR }])).not.toContain('Ibblur');
  });

  it('offers nothing far from everything or without GPS', () => {
    expect(suggestNames(ride('a'), [])).toEqual([]);
    expect(suggestNames(ride('a', { lat: undefined, lng: undefined }), [])).toEqual([]);
  });
});

describe('named spots across the app', () => {
  it('ranks only what was recorded', () => {
    const rides = [ride('a', { junctionName: 'Kengeri', stuckSeconds: 3000 }), ride('b', { junctionName: 'Hebbal' })];
    expect(rankJunctions(rides)).toEqual([
      { name: 'Kengeri', stuckMinutes: 50, rides: 1 },
      { name: 'Hebbal', stuckMinutes: 10, rides: 1 },
    ]);
    expect(rankJunctions([])).toEqual([]);
    expect(worstRecordedJunction(rides)).toBe('Kengeri');
  });

  it('puts them on the sign', () => {
    expect(junctionSign('Kengeri')).toEqual({ text: 'Kengeri' });
  });
});
