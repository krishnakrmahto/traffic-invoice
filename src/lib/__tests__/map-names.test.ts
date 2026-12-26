import { formatAway } from '@/lib/format';
import {
  MAP_JUNCTIONS,
  mapName,
  metersAway,
  nearestJunction,
  rankJunctions,
  savedStopsOf,
  SEEDED_JUNCTIONS,
  stopsOf,
} from '@/lib/junctions';
import { nameSpot, suggestNames } from '@/lib/places';
import { stopToName } from '@/lib/stops';
import type { Place, Ride, Stop } from '@/lib/types';

// 0.0009 degrees of latitude is about 100 m.
const M100 = 0.0009;
const onMap = (name: string) => MAP_JUNCTIONS.find((place) => place.name === name) as Place;
const junction = onMap('Trinity Circle');
const DOMLUR = { lat: 12.961, lng: 77.6387 };
const OUT_OF_TOWN = { lat: 12.5, lng: 77.5 };

const at = (place: { lat: number; lng: number }, north = 0): Stop => ({
  lat: place.lat + north * M100,
  lng: place.lng,
  stuckSeconds: 300,
});

function ride(id: string, stops: Stop[]): Ride {
  return {
    id,
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds: stops.reduce((total, stop) => total + stop.stuckSeconds, 0),
    distanceKm: 10,
    rupeesLost: 100,
    fuelLitres: 0.2,
    stops,
  };
}

describe('names from the map', () => {
  it('uses a junction close by, then the area, then nothing', () => {
    expect(mapName(junction.lat, junction.lng)).toBe('Trinity Circle');
    expect(mapName(12.9293, 77.5825)).toBe('Near Jayanagar');
    expect(mapName(OUT_OF_TOWN.lat, OUT_OF_TOWN.lng)).toBeUndefined();
  });

  it('names stops saved without one, and never saves the map name', () => {
    const item = ride('a', [at(junction), at(OUT_OF_TOWN)]);
    expect(stopsOf(item).map((stop) => stop.name)).toEqual(['Trinity Circle', undefined]);
    expect(savedStopsOf(item).map((stop) => stop.name)).toEqual([undefined, undefined]);
    expect(stopToName(item)?.lat).toBe(OUT_OF_TOWN.lat);
    expect(rankJunctions([item]).find((rank) => rank.name === 'Trinity Circle')?.stuckMinutes).toBe(5);
  });

  it('does not repeat a built-in junction under another name', () => {
    for (const { name, lat, lng } of SEEDED_JUNCTIONS) {
      expect(nearestJunction(lat, lng)?.name).toBe(name);
      expect(suggestNames({ name, lat, lng, stuckSeconds: 0 }, [])).not.toContain(name);
    }
  });
});

describe('corrections', () => {
  it('replaces the map name here and next time', () => {
    const item = ride('a', [at(junction, 2)]);
    const next = nameSpot(item, stopsOf(item)[0], 'Office gate', [item], []);
    expect(stopsOf(next.rides[0])[0].name).toBe('Office gate');
    expect(nearestJunction(junction.lat + 3 * M100, junction.lng, next.places)?.name).toBe('Office gate');
  });

  it('does not take over a junction further along the road', () => {
    const [here, there] = [ride('a', [at(junction, 5)]), ride('b', [at(junction)])];
    const next = nameSpot(here, stopsOf(here)[0], 'Office gate', [here, there], []);
    expect(next.rides.map((item) => stopsOf(item)[0].name)).toEqual(['Office gate', 'Trinity Circle']);
    expect(nearestJunction(junction.lat, junction.lng, next.places)).toBeNull();
  });
});

describe('distance', () => {
  it('comes in steps of 50 m, and only when it matters', () => {
    expect([40, 99, 104, 160, 512].map(formatAway)).toEqual([
      undefined,
      undefined,
      'About 100 m away',
      'About 150 m away',
      'About 500 m away',
    ]);
  });

  it('is known for junctions but not for areas or names the user chose', () => {
    const gate = onMap('Hulimavu Gate');
    const [near] = stopsOf(ride('a', [at(gate, 2)]));
    expect(near.name).toBe('Hulimavu Gate');
    expect(metersAway(near, [])).toBeCloseTo(200, -1);
    expect(metersAway(near, [gate])).toBeUndefined();
    expect(metersAway({ ...at(SEEDED_JUNCTIONS[0], 7), name: 'Silk Board' }, [])).toBeCloseTo(700, -1);
    expect(metersAway(stopsOf(ride('b', [at({ lat: 12.9293, lng: 77.5825 })]))[0], [])).toBeUndefined();
    expect(metersAway({ ...at(DOMLUR), name: 'My gym' }, [])).toBeUndefined();
  });
});
