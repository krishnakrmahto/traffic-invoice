import { junctionSign, SEEDED_JUNCTIONS, worstRecordedJunction } from '@/lib/junctions';
import type { Ride } from '@/lib/types';

function ride(junctionName: string | undefined, stuckSeconds: number): Ride {
  return {
    id: `${junctionName}-${stuckSeconds}`,
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds,
    distanceKm: 10,
    rupeesLost: 100,
    fuelLitres: 0.2,
    junctionName,
    costBasis: 'both',
  };
}

describe('worstRecordedJunction', () => {
  it('goes by time lost, not by how famous a junction is', () => {
    expect(worstRecordedJunction([ride('Silk Board', 60), ride('Mekhri Circle', 300)])).toBe('Mekhri Circle');
  });

  it('adds up rides through the same junction', () => {
    expect(worstRecordedJunction([ride('Hebbal', 200), ride('Hebbal', 200), ride('KR Puram', 300)])).toBe('Hebbal');
  });

  it('returns nothing without a named junction', () => {
    expect(worstRecordedJunction([])).toBeUndefined();
    expect(worstRecordedJunction([ride('Unnamed stretch', 900), ride(undefined, 900)])).toBeUndefined();
  });
});

describe('junctionSign', () => {
  it('names every known junction in Kannada', () => {
    for (const junction of SEEDED_JUNCTIONS) {
      expect(junctionSign(junction.name)).toEqual({ text: junction.name, kannada: junction.kannada });
    }
  });

  it('falls back to the city', () => {
    expect(junctionSign('Unnamed stretch').text).toBe('Bengaluru');
    expect(junctionSign().text).toBe('Bengaluru');
  });
});
