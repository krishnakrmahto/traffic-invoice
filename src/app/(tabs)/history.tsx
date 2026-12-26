import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useTheme } from '@/hooks/use-theme';
import { formatClock, formatDisplayDate, formatInr, formatStuck } from '@/lib/format';
import { rideTitle } from '@/lib/stops';

type EntryProps = {
  title: string;
  detail: string;
  amount: number;
  deleteLabel: string;
  onOpen: () => void;
  onDelete: () => void;
};

function Entry({ title, detail, amount, deleteLabel, onOpen, onDelete }: EntryProps) {
  const theme = useTheme();
  return (
    <View style={[styles.entry, { borderColor: theme.rule }]}>
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        style={({ pressed }) => [styles.main, { opacity: pressed ? 0.6 : 1 }]}>
        <View style={styles.text}>
          <ThemedText type="bold">{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {detail}
          </ThemedText>
        </View>
        <ThemedText type="amount">₹{formatInr(amount)}</ThemedText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={deleteLabel}
        onPress={onDelete}
        style={({ pressed }) => [styles.delete, { opacity: pressed ? 0.5 : 1 }]}>
        <SymbolView
          name={{ ios: 'trash', android: 'delete', web: 'delete' }}
          tintColor={theme.textSecondary}
          size={22}
        />
      </Pressable>
    </View>
  );
}

export default function HistoryScreen() {
  const { rides, deleteRide } = useApp();

  const confirmDelete = (onDelete: () => void) => {
    Alert.alert('Delete this ride?', 'This takes it off your bill and this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: Copy.delete, style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <Screen tabBar>
      <ThemedText type="display">History</ThemedText>

      {rides.length === 0 ? (
        <View style={styles.empty}>
          <ThemedText type="subtitle">No rides yet</ThemedText>
          <ThemedText themeColor="textSecondary">{Copy.emptyHistory}</ThemedText>
          <Button label={Copy.startRide} onPress={() => router.push('/ride')} />
        </View>
      ) : null}

      {rides.length > 0 ? (
        <View>
          {rides.map((ride) => (
            <Entry
              key={ride.id}
              title={rideTitle(ride)}
              detail={`${formatDisplayDate(ride.startedAt)}, ${formatClock(ride.startedAt)}, ${formatStuck(ride.stuckSeconds)} stuck`}
              amount={ride.rupeesLost}
              deleteLabel={`Delete the ride from ${formatDisplayDate(ride.startedAt)}, ${formatClock(ride.startedAt)}`}
              onOpen={() => router.push(`/ride/${ride.id}`)}
              onDelete={() => confirmDelete(() => void deleteRide(ride.id))}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    gap: Spacing.three,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1.5,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 72,
    paddingVertical: Spacing.two,
  },
  text: {
    flex: 1,
  },
  delete: {
    width: MinTouchTarget,
    height: MinTouchTarget,
    marginRight: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
