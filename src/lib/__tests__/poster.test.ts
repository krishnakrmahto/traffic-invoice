import { billFromRides, type Bill } from '@/lib/bill';
import { billPoster, ridePoster } from '@/lib/poster';
import type { Ride } from '@/lib/types';

const FAR = { lat: 12.5, lng: 77.5 };

function ride(overrides: Partial<Ride> = {}): Ride {
  return {
    id: 'a',
    startedAt: '2026-12-01T03:30:00.000Z',
    endedAt: '2026-12-01T04:30:00.000Z',
    stuckSeconds: 1800,
    distanceKm: 10,
    rupeesLost: 330,
    fuelLitres: 0.3,
    fuelRupees: 30,
    costBasis: 'both',
    stops: [
      { name: 'My flat', ...FAR, stuckSeconds: 1200 },
      { name: 'Silk Board', lat: 12.9172, lng: 77.6228, stuckSeconds: 600 },
    ],
    ...overrides,
  };
}

const bill = (rides: Ride[]) => billFromRides(rides, 8) as Bill;

describe('what a shared image gives away', () => {
  it('leaves out time, fuel and personal places by default', () => {
    for (const poster of [ridePoster(ride(), undefined, false), billPoster(bill([ride()]), 'My flat', undefined, false)]) {
      const text = JSON.stringify(poster);
      expect(text).not.toMatch(/My flat|stuck|litres|\bmin\b/i);
      expect(poster.sign.text).toBe('Bengaluru');
      expect(poster.invoice.lines).toEqual([
        { label: 'Other roads', amount: '₹220' },
        { label: 'Silk Board', amount: '₹110' },
      ]);
    }
  });

  it('shows them when asked', () => {
    const poster = ridePoster(ride(), 'Krishna', true);
    expect(poster.sign.text).toBe('My flat');
    expect(poster.lines[0]).toBe('30 min stuck in 2 places');
    expect(poster.invoice.entries).toContainEqual({ label: 'From', value: 'Krishna' });
  });
});

describe('invoice lines', () => {
  it('folds a long list without losing a rupee', () => {
    const stops = [1, 2, 3, 4, 5, 6].map((n) => ({ name: `Place ${n}`, ...FAR, stuckSeconds: 100 * n }));
    const { lines } = billPoster(bill([ride({ stops, stuckSeconds: 2100, rupeesLost: 210 })]), undefined, undefined, true).invoice;
    expect(lines.map((line) => line.label)).toEqual(['Place 6', 'Place 5', 'Place 4', '3 more places']);
    expect(lines.reduce((sum, line) => sum + Number(line.amount.slice(1)), 0)).toBe(210);
  });
});

describe('a clear road', () => {
  it('has no stamp and nothing to pay', () => {
    const poster = ridePoster(ride({ stops: [], stuckSeconds: 0, rupeesLost: 0, fuelRupees: 0 }), undefined, false);
    expect(poster.owed).toBe(false);
    expect(poster.headline.join(' ')).toBe('Bengaluru behaved today');
  });
});
