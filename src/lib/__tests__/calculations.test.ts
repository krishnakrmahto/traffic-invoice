/// <reference types="jest" />

import {
  comparisonLine,
  hourlyRate,
  idleLitresPerHour,
  liveRideCost,
  liveRideRupees,
  profileRideCost,
} from '@/lib/calculations';
import { ctcInputFromRupees, rupeesFromCtcInput } from '@/lib/format';
import { nearestJunction } from '@/lib/junctions';
import { isStuckSample } from '@/lib/ride-meter';
import { applySampleToSession, createRideSession, elapsedSeconds } from '@/lib/ride-session';
import type { GpsSample } from '@/lib/types';

describe('cost formulas', () => {
  it('computes hourly rate from CTC and working time', () => {
    expect(hourlyRate(1_200_000, 250, 8)).toBe(600);
  });

  it('uses idle fuel rates by vehicle', () => {
    expect(idleLitresPerHour('two_wheeler')).toBe(0.6);
    expect(idleLitresPerHour('car')).toBe(1);
    expect(idleLitresPerHour('auto_cab')).toBe(0.8);
  });

  it('picks the largest comparison unit that fits', () => {
    expect(comparisonLine(45_000)).toBe('about 3 Goa trips');
    expect(comparisonLine(900)).toBe('about 3 movie tickets');
    expect(comparisonLine(284)).toBe('about 7 filter coffees');
    expect(comparisonLine(45)).toBe('about 1 filter coffee');
    expect(comparisonLine(12)).toBe('not even a filter coffee');
  });

  it('computes live ride rupees from stuck seconds', () => {
    expect(liveRideRupees(3600, 600)).toBe(600);
  });

  it('computes live ride cost from the selected basis', () => {
    expect(liveRideCost(3600, 600, 'two_wheeler', 100, 'salary')).toBe(600);
    expect(liveRideCost(3600, 600, 'two_wheeler', 100, 'petrol')).toBe(60);
    expect(liveRideCost(3600, 600, 'two_wheeler', 100, 'both')).toBe(660);
  });
});

describe('ride meter and junctions', () => {
  const sample = (overrides: Partial<GpsSample>): GpsSample => ({
    latitude: 12.9172,
    longitude: 77.6228,
    accuracy: 10,
    speedMps: 1,
    timestamp: 1_000,
    ...overrides,
  });

  it('treats speed under 10 km/h as stuck', () => {
    expect(isStuckSample(sample({ speedMps: 2 }), null)).toBe(true);
    expect(isStuckSample(sample({ speedMps: 4 }), null)).toBe(false);
  });

  it('matches Silk Board within 800 m', () => {
    expect(nearestJunction(12.9172, 77.6228)?.name).toBe('Silk Board');
    expect(nearestJunction(12.8, 77.5)).toBeNull();
  });

  it('keeps adding stuck time across later GPS samples', () => {
    const first = applySampleToSession(
      createRideSession('2026-12-23T09:00:00.000Z'),
      sample({ timestamp: 1_000, speedMps: 1 }),
    );
    const second = applySampleToSession(first, sample({ timestamp: 4_000, speedMps: 1 }));
    expect(second.stuckSeconds).toBe(3);
    expect(elapsedSeconds(second, Date.parse('2026-12-23T09:00:12.000Z'))).toBe(12);
  });
});

describe('salary input', () => {
  it('reads small numbers as lakhs and large ones as rupees', () => {
    expect(rupeesFromCtcInput('24')).toBe(2_400_000);
    expect(rupeesFromCtcInput('18.5')).toBe(1_850_000);
    expect(rupeesFromCtcInput('24,00,000')).toBe(2_400_000);
    expect(rupeesFromCtcInput('')).toBe(0);
  });

  it('shows a saved salary back in lakhs', () => {
    expect(ctcInputFromRupees(1_850_000)).toBe('18.5');
    expect(ctcInputFromRupees(0)).toBe('');
  });
});

describe('profile ride cost', () => {
  it('uses the default CTC until a salary is saved', () => {
    const profile = {
      annualCtc: 0,
      vehicle: 'two_wheeler',
      fuelPrice: 100,
      workingHoursPerDay: 8,
      workingDaysPerYear: 250,
      costBasis: 'both',
      bubbleOn: true,
      bubbleTime: 'stuck',
    } as const;
    expect(profileRideCost(profile, 3600)).toBe(660);
    expect(profileRideCost({ ...profile, annualCtc: 2_400_000 }, 3600)).toBe(1260);
  });
});
