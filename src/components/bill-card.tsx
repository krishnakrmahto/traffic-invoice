import { StyleSheet, Text, View } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { Paper, PaperEntry, PaperHead, PaperLine, PaperSmall } from '@/components/paper';
import { Copy } from '@/constants/copy';
import { Fonts, InvoicePaper, Road } from '@/constants/theme';
import type { Bill } from '@/lib/bill';
import { formatDisplayDate, formatInr, formatRides, formatStuck, invoiceNumber } from '@/lib/format';

type BillCardProps = {
  bill: Bill;
  width: number;
  /** Who is billing the city. */
  from?: string;
  /** Plays the stamp as the bill prints. */
  printing?: boolean;
};

export function BillCard({ bill, width, from, printing = false }: BillCardProps) {
  const first = formatDisplayDate(bill.firstRideAt);
  const last = formatDisplayDate(bill.latest.endedAt);

  return (
    <Paper>
      <PaperHead title="Invoice" stamp={<DueStamp thump={printing} />} />

      <PaperEntry label="No." value={invoiceNumber(bill.latest.endedAt, bill.latest.id)} />
      <PaperEntry label="Period" value={first === last ? last : `${first} to ${last}`} />
      <PaperEntry label="Billed to" value={Copy.billedTo} />
      <PaperEntry label="From" value={from || Copy.defaultFrom} />

      <View style={styles.lines}>
        {bill.lines.map((line) => (
          <PaperLine
            key={line.junctionName ?? Copy.otherRoads}
            label={line.junctionName ?? Copy.otherRoads}
            detail={`${formatRides(line.rides)}, ${formatStuck(line.stuckSeconds)}`}
            amount={`₹${formatInr(line.rupees)}`}
          />
        ))}
      </View>

      <View style={styles.total}>
        <Text style={styles.totalLabel}>Total due, so far</Text>
        <Amount value={bill.totalInr} width={width - 84} max={64} color={Road.ink} />
      </View>

      <Text style={styles.note}>
        {formatStuck(bill.stuckSeconds)} stuck and {bill.fuelLitres.toFixed(2)} litres burned going nowhere.
        {bill.comparison ? ` That is ${bill.comparison}.` : ''}
      </Text>
      <Text style={styles.pay}>{Copy.payUp}</Text>
      <PaperSmall>{Copy.invoiceDisclaimer}</PaperSmall>
    </Paper>
  );
}

const styles = StyleSheet.create({
  lines: {
    paddingVertical: 12,
    borderTopWidth: 2,
    borderTopColor: InvoicePaper.ink,
  },
  total: {
    backgroundColor: Road.yellow,
    marginHorizontal: -22,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 8,
  },
  totalLabel: {
    color: Road.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 20,
  },
  note: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.sans,
    fontSize: 16,
    lineHeight: 23,
    marginTop: 16,
  },
  pay: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 30,
    marginTop: 12,
    marginBottom: 8,
  },
});
