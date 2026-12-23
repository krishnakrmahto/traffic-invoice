import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Road, Fonts } from '@/constants/theme';

const HOLD_MS = 900;

type HoldButtonProps = {
  label: string;
  holdingLabel: string;
  disabled?: boolean;
  onComplete: () => void;
};

/** Needs a deliberate hold, so a pothole or a glove cannot end the ride. */
export function HoldButton({ label, holdingLabel, disabled = false, onComplete }: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const progress = useSharedValue(0);
  const fill = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={onComplete}
      disabled={disabled}
      delayLongPress={HOLD_MS}
      onLongPress={onComplete}
      onPressIn={() => {
        setHolding(true);
        progress.set(withTiming(1, { duration: HOLD_MS, easing: Easing.linear }));
      }}
      onPressOut={() => {
        setHolding(false);
        progress.set(withTiming(0, { duration: 160 }));
      }}
      style={[styles.plate, { opacity: disabled ? 0.6 : 1 }]}>
      <Animated.View style={[styles.fill, fill]} />
      <Text style={styles.text} maxFontSizeMultiplier={1.2} numberOfLines={1}>
        {holding ? holdingLabel : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plate: {
    flex: 1,
    height: 72,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: Road.ink,
    outlineWidth: 2,
    outlineColor: Road.white,
    outlineStyle: 'solid',
    backgroundColor: Road.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    userSelect: 'none',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#FF9C94',
  },
  text: {
    color: Road.ink,
    fontFamily: Fonts.display,
    fontSize: 25,
    lineHeight: 30,
  },
});
