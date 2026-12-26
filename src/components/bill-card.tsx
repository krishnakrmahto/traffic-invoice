import { StyleSheet, Text, View } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { Paper, PaperEntry, PaperHead, PaperLine, PaperSmall } from '@/components/paper';
import { Copy } from '@/constants/copy';
import { Fonts, InvoicePaper, Road } from '@/constants/theme';
import type { Bill } from '@/lib/bill';
import { formatInr, formatPeriod, formatRides, formatStuck, invoiceNumber } from '@/lib/format';

type BillCardProps = {
  bill: Bill;
  width: number;
  /** Who is billing the city. */
  from?: string;
  /** Plays the stamp as the bill prints. */
  printing?: boolean;
};

export function BillCard({ bill, width, from, printing = false }: BillCardProps) {
  return (
    <Paper>
      <PaperHead title="Invoice" stamp={bill.totalInr > 0 ? <DueStamp thump={printing} /> : null} />

      <View style={styles.total}>
        <Text style={styles.totalLabel}>Total due</Text>
        <Amount value={bill.totalInr} width={width - 84} max={84} color={Road.ink} />
        <Text style={styles.note}>
          {bill.comparison
            ? `${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}. That is ${bill.comparison}.`
            : Copy.nothingLost}
        </Text>
      </View>

      <PaperEntry label="No." value={invoiceNumber(bill.latest.endedAt, bill.latest.id)} />
      <PaperEntry label="Period" value={formatPeriod(bill.firstRideAt, bill.latest.endedAt)} />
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

      {bill.fuelInr != null && bill.fuelInr < bill.totalInr ? (
        <PaperEntry label="Your time" value={`₹${formatInr(bill.totalInr - bill.fuelInr)}`} />
      ) : null}
      {bill.fuelLitres > 0 ? (
        <PaperEntry
          label="Fuel"
          value={`${bill.fuelInr == null ? '' : `₹${formatInr(bill.fuelInr)} for `}${bill.fuelLitres.toFixed(2)} L burned going nowhere`}
        />
      ) : null}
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
    marginBottom: 6,
  },
  totalLabel: {
    color: Road.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 20,
  },
  note: {
    color: Road.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 21,
    paddingBottom: 4,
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
