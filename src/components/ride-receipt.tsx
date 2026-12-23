import { StyleSheet, Text, View } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { Paper, PaperEntry, PaperHead, PaperLine, PaperSmall } from '@/components/paper';
import { Copy } from '@/constants/copy';
import { Road, Fonts } from '@/constants/theme';
import { formatClock, formatDisplayDate, formatInr, formatKm, formatStuck } from '@/lib/format';
import { UNNAMED_STRETCH } from '@/lib/junctions';
import { splitRide } from '@/lib/stops';
import type { Ride, Stop } from '@/lib/types';

type RideReceiptProps = {
  ride: Ride;
  width: number;
  /** Called with the stop whose line was tapped. */
  onStop: (stop: Stop) => void;
};

export function RideReceipt({ ride, width, onStop }: RideReceiptProps) {
  const parts = splitRide(ride);
  const canTap = (stop?: Stop) => stop?.lat != null && stop.lng != null;

  return (
    <Paper>
      <PaperHead title="Ride receipt" stamp={<DueStamp />} />

      <View style={styles.total}>
        <Text style={styles.totalLabel}>Lost on this ride</Text>
        <Amount value={ride.rupeesLost} width={width - 84} max={84} color={Road.ink} />
      </View>

      {parts.length > 0 ? (
        <View style={styles.lines}>
          {parts.map(({ stop, stuckSeconds, rupees }, index) => (
            <PaperLine
              key={index}
              label={stop ? (stop.name ?? UNNAMED_STRETCH) : Copy.shortStops}
              detail={`${formatStuck(stuckSeconds)}${stop?.at ? ` from ${formatClock(stop.at)}` : ''}`}
              amount={`₹${formatInr(rupees)}`}
              onPress={stop && canTap(stop) ? () => onStop(stop) : undefined}
            />
          ))}
          {parts.some(({ stop }) => canTap(stop)) ? <PaperSmall>{Copy.spotTapHint}</PaperSmall> : null}
        </View>
      ) : null}

      <PaperEntry label="Date" value={formatDisplayDate(ride.endedAt)} />
      <PaperEntry label="Stuck" value={formatStuck(ride.stuckSeconds)} />
      <PaperEntry label="Distance" value={`${formatKm(ride.distanceKm)} km`} />
      <PaperEntry label="Fuel" value={`${ride.fuelLitres.toFixed(2)} L burned while stuck`} />

      <View style={styles.foot}>
        <PaperSmall>{Copy.invoiceDisclaimer}</PaperSmall>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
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
  lines: {
    paddingVertical: 8,
  },
  foot: {
    marginTop: 10,
  },
});
