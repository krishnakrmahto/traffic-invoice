import { type ReactNode } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { RoadSign, type Sign } from '@/components/road-sign';
import { Road } from '@/constants/theme';

const JAM_RATIO = 220 / 412;

type JamSceneProps = {
  /** Outer width. The jam keeps its proportions across it. */
  width: number;
  sign?: Sign;
  /** Sits in the dark sky between the sign and the traffic. */
  children: ReactNode;
  /** Brake lights on. */
  braking?: boolean;
  /** Shorter jam and a tighter sign, for short screens. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Everything in front of you is braking, and the bill hangs in the sky above it. */
export function JamScene({
  width,
  sign,
  children,
  braking = true,
  compact = false,
  style,
  contentStyle,
}: JamSceneProps) {
  const height = width * JAM_RATIO;
  return (
    <View style={[styles.scene, { width }, style]}>
      {sign ? <RoadSign sign={sign} compact={compact} /> : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
      <View style={[styles.jam, { height: compact ? height * 0.66 : height }]}>
        {/* Not expo-image: its hardware bitmaps on Android cannot be drawn into the exported share image. */}
        <Image
          source={
            braking ? require('@/assets/images/jam-lit.webp') : require('@/assets/images/jam-off.webp')
          }
          accessible={false}
          aria-hidden
          fadeDuration={0}
          style={{ width, height }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: Road.asphalt,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    zIndex: 1,
  },
  jam: {
    marginTop: -8,
    flexShrink: 1,
    overflow: 'hidden',
  },
});
