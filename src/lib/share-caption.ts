import { Copy } from '@/constants/copy';
import type { Bill } from '@/lib/bill';
import { comparisonLine } from '@/lib/calculations';
import { formatInr, formatRides, formatStuck } from '@/lib/format';
import type { Period } from '@/lib/periods';
import type { Ride } from '@/lib/types';

const WHEN: Record<Period, string> = { week: 'this week', month: 'this month', all: 'so far' };

const ending = `${Copy.payUp} ${Copy.disclaimer}`;

/** Time stays out unless asked for: amount and time together give away the salary. */
export function billShareCaption(bill: Bill, period: Period, details: boolean): string {
  const total = formatInr(bill.totalInr);
  const facts = details
    ? ` That's ${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}.`
    : bill.comparison
      ? ` That is ${bill.comparison}.`
      : '';
  return `Bengaluru traffic has cost me ₹${total} ${WHEN[period]}.${facts} ${ending}`;
}

export function rideShareCaption(ride: Ride, details: boolean): string {
  if (ride.rupeesLost === 0) {
    return `${Copy.clearHeadline.join(' ')}. ₹0 lost to traffic. ${Copy.disclaimer}`;
  }
  const facts = details ? `${formatStuck(ride.stuckSeconds)} stuck` : comparisonLine(ride.rupeesLost);
  return `One ride in Bengaluru traffic cost me ₹${formatInr(ride.rupeesLost)}. That is ${facts}. ${ending}`;
}
