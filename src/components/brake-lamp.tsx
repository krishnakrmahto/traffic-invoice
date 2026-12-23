import { StyleSheet, View } from 'react-native';

import { Road } from '@/constants/theme';

export function BrakeLamp({ on, size = 1 }: { on: boolean; size?: number }) {
  return (
    <View style={{ width: 26 * size, height: 44 * size }}>
      {on ? (
        <>
          <View style={[styles.halo, { inset: -14 * size, borderRadius: 30 * size, opacity: 0.16 }]} />
          <View style={[styles.halo, { inset: -6 * size, borderRadius: 18 * size, opacity: 0.32 }]} />
        </>
      ) : null}
      <View style={[styles.lamp, { borderRadius: 7 * size }]}>
        <View style={[styles.indicator, { height: 12 * size }]} />
        <View style={[styles.brake, { backgroundColor: on ? Road.lampOn : Road.lampOff }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
    backgroundColor: Road.lampOn,
  },
  lamp: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Road.rubber,
  },
  indicator: {
    backgroundColor: Road.indicator,
  },
  brake: {
    flex: 1,
  },
});
