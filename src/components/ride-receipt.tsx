import { StyleSheet, Text, View } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { Paper, PaperEntry, PaperHead, PaperLine, PaperSmall } from '@/components/paper';
import { Copy } from '@/constants/copy';
import { Road, Fonts } from '@/constants/theme';
import { comparisonLine, includesPetrol, normalizeCostBasis, rideFuelRupees } from '@/lib/calculations';
import { formatAway, formatClock, formatClockRange, formatDisplayDate, formatInr, formatKm, formatStuck } from '@/lib/format';
import { metersAway, stopsOf, UNNAMED_STRETCH } from '@/lib/junctions';
import { splitRide } from '@/lib/stops';
import type { Place, Ride, Stop } from '@/lib/types';

type RideReceiptProps = {
  ride: Ride;
  /** Names the user chose, which get no distance. */
  places: Place[];
  width: number;
  /** Called with the stop whose line was tapped. */
  onStop: (stop: Stop) => void;
};

/** The ride in one breath: how long, where, and what that would have bought. */
function summary(ride: Ride): string {
  if (ride.noGps) {
    return Copy.noGpsNote;
  }
  if (ride.rupeesLost === 0) {
    return Copy.clearRideNote;
  }
  const worst = stopsOf(ride)[0]?.name;
  const where = !worst ? '' : `, worst ${worst.startsWith('Near ') ? worst.replace('Near', 'near') : `at ${worst}`}`;
  return `${formatStuck(ride.stuckSeconds)} stuck${where}. That is ${comparisonLine(ride.rupeesLost)}.`;
}

export function RideReceipt({ ride, places, width, onStop }: RideReceiptProps) {
  const parts = splitRide(ride);
  const petrol = includesPetrol(normalizeCostBasis(ride.costBasis));
  const fuel = rideFuelRupees(ride);
  const detailFor = (stuckSeconds: number, stop?: Stop) => {
    const away = stop && metersAway(stop, places);
    const time = `${formatStuck(stuckSeconds)}${stop?.at ? ` from ${formatClock(stop.at)}` : ''}`;
    return [away && formatAway(away), time].filter(Boolean).join('\n');
  };
  const canTap = (stop?: Stop) => stop?.lat != null && stop.lng != null;

  return (
    <Paper>
      <PaperHead title="Ride receipt" stamp={ride.rupeesLost > 0 ? <DueStamp /> : null} />

      <View style={styles.total}>
        <Text style={styles.totalLabel}>
          {ride.rupeesLost > 0 || ride.noGps ? 'Lost on this ride' : Copy.clearHeadline.join(' ')}
        </Text>
        <Amount value={ride.rupeesLost} width={width - 84} max={84} color={Road.ink} />
        <Text style={styles.note}>{summary(ride)}</Text>
      </View>

      {parts.length > 0 ? (
        <View style={styles.lines}>
          {parts.map(({ stop, stuckSeconds, rupees }, index) => (
            <PaperLine
              key={index}
              label={stop ? (stop.name ?? UNNAMED_STRETCH) : Copy.shortStops}
              detail={detailFor(stuckSeconds, stop)}
              amount={`₹${formatInr(rupees)}`}
              onPress={stop && canTap(stop) ? () => onStop(stop) : undefined}
            />
          ))}
          {parts.some(({ stop }) => canTap(stop)) ? <PaperSmall>{Copy.spotTapHint}</PaperSmall> : null}
        </View>
      ) : null}

      <PaperEntry label="Date" value={formatDisplayDate(ride.endedAt)} />
      <PaperEntry label="Time" value={formatClockRange(ride.startedAt, ride.endedAt)} />
      {ride.pausedSeconds ? <PaperEntry label="Paused" value={formatStuck(ride.pausedSeconds)} /> : null}
      <PaperEntry label="Stuck" value={formatStuck(ride.stuckSeconds)} />
      <PaperEntry label="Distance" value={`${formatKm(ride.distanceKm)} km`} />
      {fuel != null && fuel < ride.rupeesLost ? (
        <PaperEntry label="Your time" value={`₹${formatInr(ride.rupeesLost - fuel)}`} />
      ) : null}
      {petrol && ride.rupeesLost > 0 ? (
        <PaperEntry
          label="Fuel"
          value={`${fuel == null ? '' : `₹${formatInr(fuel)} for `}${ride.fuelLitres.toFixed(2)} L burned while stuck`}
        />
      ) : null}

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
  note: {
    color: Road.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 21,
    paddingBottom: 4,
  },
  lines: {
    paddingVertical: 8,
  },
  foot: {
    marginTop: 10,
  },
});
