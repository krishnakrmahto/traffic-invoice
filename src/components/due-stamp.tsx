import { StyleSheet, Text, View } from 'react-native';
import Animated, { Keyframe, ReduceMotion } from 'react-native-reanimated';

import { Copy } from '@/constants/copy';
import { Fonts, InvoicePaper } from '@/constants/theme';

const Thump = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 2.1 }] },
  60: { opacity: 1, transform: [{ scale: 0.94 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
});

type DueStampProps = {
  size?: number;
  thump?: boolean;
  /** Brighter ink for dark scenes. */
  color?: string;
};

/** Rubber stamp. Lands with a thump when a bill has just been made. */
export function DueStamp({ size = 1, thump = false, color = InvoicePaper.stamp }: DueStampProps) {
  return (
    <Animated.View
      pointerEvents="none"
      entering={thump ? Thump.duration(320).delay(520).reduceMotion(ReduceMotion.System) : undefined}>
      <View style={[styles.outer, { borderColor: color, padding: 2 * size, borderWidth: 3 * size, borderRadius: 7 * size }]}>
        <View
          style={[
            styles.inner,
            { borderColor: color, borderWidth: size, borderRadius: 3 * size, paddingHorizontal: 11 * size, paddingVertical: 3 * size },
          ]}>
          <Text allowFontScaling={false} style={[styles.due, { color, fontSize: 30 * size, lineHeight: 31 * size }]}>
            {Copy.due}
          </Text>
          <Text allowFontScaling={false} style={[styles.kannada, { color, fontSize: 12 * size, lineHeight: 18 * size }]}>
            {Copy.dueKannada}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    transform: [{ rotate: '-11deg' }],
    alignSelf: 'flex-start',
  },
  inner: {
    alignItems: 'center',
  },
  due: {
    fontFamily: Fonts.display,
    letterSpacing: 2,
  },
  kannada: {
    fontFamily: Fonts.sansBold,
  },
});
