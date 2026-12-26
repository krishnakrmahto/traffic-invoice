import type { Ride } from '@/lib/types';

export type Period = 'week' | 'month' | 'all';

/** Weeks start on Monday. `back` counts whole weeks or months before this one. */
function startOf(period: 'week' | 'month', now: Date, back: number): number {
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  return period === 'month'
    ? new Date(year, month - back, 1).getTime()
    : new Date(year, month, day - ((now.getDay() + 6) % 7) - 7 * back).getTime();
}

/** Rides that ended in this week or month, or in one before it. */
export function ridesIn(rides: Ride[], period: Period, back = 0, now = new Date()): Ride[] {
  if (period === 'all') {
    return rides;
  }
  const from = startOf(period, now, back);
  const to = startOf(period, now, back - 1);
  return rides.filter((ride) => {
    const ended = Date.parse(ride.endedAt);
    return ended >= from && ended < to;
  });
}

export function totalIn(rides: Ride[], period: Period, back = 0, now = new Date()): number {
  return ridesIn(rides, period, back, now).reduce((total, ride) => total + ride.rupeesLost, 0);
}
