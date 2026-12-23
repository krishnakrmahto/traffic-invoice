import { type RefObject } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { JamScene } from '@/components/jam-scene';
import type { Sign } from '@/components/road-sign';
import { Copy } from '@/constants/copy';
import { Colors, Fonts, Road } from '@/constants/theme';
import type { Bill } from '@/lib/bill';
import { formatRides, formatStuck } from '@/lib/format';
import { junctionSign, stopsOf } from '@/lib/junctions';
import type { Ride } from '@/lib/types';

export type ShareFormat = 'story' | 'square';

/** Fixed layout sizes, so text never depends on the phone's width. Square is roomier so a two-line route still fits. */
const POSTER_WIDTH = { story: 360, square: 412 } as const;
const POSTER_HEIGHT = { story: 640, square: 412 } as const;

export type Poster = {
  headline: readonly string[];
  amount: number;
  sign: Sign;
  lines: string[];
};

export function billPoster(bill: Bill, worstJunction?: string): Poster {
  return {
    headline: Copy.owedHeadline,
    amount: bill.totalInr,
    sign: junctionSign(worstJunction),
    lines: [
      `${formatStuck(bill.stuckSeconds)} stuck over ${formatRides(bill.rides)}`,
      ...(bill.workingDaysLost >= 1 ? [`${bill.workingDaysLost.toFixed(1)} working days of my life`] : []),
      `${bill.fuelLitres.toFixed(2)} litres burned going nowhere`,
      ...(bill.comparison ? [`That is ${bill.comparison}`] : []),
    ],
  };
}

export function ridePoster(ride: Ride): Poster {
  const places = stopsOf(ride).length;
  return {
    headline: Copy.rideHeadline,
    amount: ride.rupeesLost,
    sign: junctionSign(ride.junctionName),
    lines: [
      `${formatStuck(ride.stuckSeconds)} stuck${places > 1 ? ` in ${places} places` : ''}`,
      `${ride.fuelLitres.toFixed(2)} litres burned going nowhere`,
    ],
  };
}

function PosterArt({ poster, format }: { poster: Poster; format: ShareFormat }) {
  const story = format === 'story';
  const width = POSTER_WIDTH[format];
  return (
    <View style={[styles.poster, { width, height: POSTER_HEIGHT[format] }, story && styles.story]}>
      <JamScene
        width={width}
        sign={poster.sign}
        compact={!story}
        style={styles.scene}
        contentStyle={story ? styles.storyContent : styles.squareContent}>
        <View style={styles.headRow}>
          <Text allowFontScaling={false} style={[styles.headline, story && styles.storyHeadline]}>
            {poster.headline.join(story ? '\n' : ' ')}
          </Text>
          <DueStamp size={story ? 1.15 : 0.8} color={Colors.dark.stamp} />
        </View>
        <Amount value={poster.amount} width={width - 48} max={story ? 116 : 96} color={Road.yellow} />
        {(story ? poster.lines : poster.lines.slice(0, 1)).map((line) => (
          <Text key={line} allowFontScaling={false} style={styles.line}>
            {line}
          </Text>
        ))}
        {story ? (
          <Text allowFontScaling={false} style={styles.pay}>
            {Copy.payUp}
          </Text>
        ) : null}
      </JamScene>
      <Text allowFontScaling={false} style={styles.disclaimer}>
        {Copy.disclaimer}
      </Text>
    </View>
  );
}

type SharePosterProps = {
  poster: Poster;
  format?: ShareFormat;
  previewHeight: number;
  /** Attached to the full-size copy that gets exported. */
  captureRef: RefObject<ViewInstance | null>;
};

/** A small preview to look at, plus a full-size copy off screen to export. */
export function SharePoster({ poster, format = 'story', previewHeight, captureRef }: SharePosterProps) {
  const width = POSTER_WIDTH[format];
  const height = POSTER_HEIGHT[format];
  const scale = previewHeight / height;

  return (
    <View style={styles.wrap}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="Preview of the image you will share"
        style={[styles.preview, { width: width * scale, height: previewHeight }]}>
        <View style={{ width, height, transform: [{ scale }], transformOrigin: 'top left' }}>
          <PosterArt poster={poster} format={format} />
        </View>
      </View>
      <View
        ref={captureRef}
        collapsable={false}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[styles.capture, { width, height }]}>
        <PosterArt poster={poster} format={format} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  preview: {
    overflow: 'hidden',
    borderRadius: 10,
  },
  capture: {
    position: 'absolute',
    left: -3000,
    top: 0,
  },
  poster: {
    backgroundColor: Road.asphalt,
    overflow: 'hidden',
  },
  // Stories covers the top and bottom with its own controls, so the sign stays below them.
  story: {
    paddingTop: 40,
    paddingBottom: 22,
  },
  // Takes what the disclaimer leaves. The jam crops at the bottom when text runs long.
  scene: {
    flex: 1,
    justifyContent: 'space-between',
  },
  storyContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  squareContent: {
    paddingHorizontal: 24,
    paddingTop: 6,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headline: {
    flex: 1,
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 32,
  },
  storyHeadline: {
    fontSize: 44,
    lineHeight: 43,
  },
  line: {
    color: Road.white,
    fontFamily: Fonts.condensed,
    fontSize: 20,
    lineHeight: 26,
  },
  pay: {
    color: Road.yellow,
    fontFamily: Fonts.display,
    fontSize: 27,
    lineHeight: 32,
    marginTop: 6,
  },
  disclaimer: {
    color: Road.onAsphalt,
    fontFamily: Fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    paddingVertical: 7,
    textAlign: 'center',
  },
});
