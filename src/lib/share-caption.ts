import { Copy } from '@/constants/copy';
import type { Bill } from '@/lib/bill';
import { formatInr, formatRides, formatStuck } from '@/lib/format';

export function billShareCaption(bill: Bill): string {
  const total = formatInr(bill.totalInr);
  return `Bengaluru traffic has cost me ₹${total} so far. That's ${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}. ${Copy.payUp} ${Copy.disclaimer}`;
}
