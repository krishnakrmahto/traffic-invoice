import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Fonts } from '@/constants/theme';
import { amountFontSize } from '@/lib/amount-size';
import { formatInr } from '@/lib/format';

type AmountProps = {
  value: number;
  /** Space the amount has to fit into. */
  width: number;
  max: number;
  color: string;
  style?: StyleProp<TextStyle>;
};

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const LINE = 1.22;
const CELL = 0.46;

/** A rupee figure at the largest size that fits its panel. */
export function Amount({ value, width, max, color, style }: AmountProps) {
  const text = formatInr(value);
  const size = amountFontSize(text, width, max);
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={[styles.text, { color, fontSize: size, lineHeight: size }, style]}>
      ₹{text}
    </Text>
  );
}

function Wheel({ digit, size, color }: { digit: number; size: number; color: string }) {
  const reduceMotion = useReducedMotion();
  const position = useSharedValue(digit);

  useEffect(() => {
    position.set(
      reduceMotion ? digit : withTiming(digit, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
  }, [digit, position, reduceMotion]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: -position.get() * size * LINE }],
  }));

  return (
    <View style={{ width: size * CELL, height: size * LINE, overflow: 'hidden' }}>
      <Animated.View style={animated}>
        {DIGITS.map((item) => (
          <Text
            key={item}
            allowFontScaling={false}
            style={[styles.digit, { color, fontSize: size, lineHeight: size * LINE }]}>
            {item}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/** The live meter. Digits roll like the drums of an old meter and never shift sideways. */
export function MeterAmount({ value, width, max, color }: Omit<AmountProps, 'style'>) {
  const text = formatInr(value);
  const size = amountFontSize(text, width, max);
  const chars = [...text];

  return (
    <View
      accessible
      accessibilityLabel={`${text} rupees`}
      style={[styles.meter, { marginVertical: -size * 0.16 }]}>
      <Text allowFontScaling={false} style={[styles.text, { color, fontSize: size, lineHeight: size * LINE }]}>
        ₹
      </Text>
      {chars.map((char, index) => {
        const place = chars.length - index;
        return char === ',' ? (
          <Text
            key={place}
            allowFontScaling={false}
            style={[styles.text, { color, fontSize: size, lineHeight: size * LINE }]}>
            ,
          </Text>
        ) : (
          <Wheel key={place} digit={Number(char)} size={size} color={color} />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: Fonts.display,
  },
  meter: {
    flexDirection: 'row',
  },
  digit: {
    fontFamily: Fonts.display,
    textAlign: 'center',
  },
});
