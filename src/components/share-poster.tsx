import { type RefObject } from 'react';
import { StyleSheet, Text, View, type ViewInstance } from 'react-native';

import { Amount } from '@/components/amount';
import { DueStamp } from '@/components/due-stamp';
import { JamScene } from '@/components/jam-scene';
import { Copy } from '@/constants/copy';
import { Colors, Fonts, InvoicePaper, Road } from '@/constants/theme';
import type { Poster } from '@/lib/poster';

export type ShareFormat = 'story' | 'square' | 'invoice';

/** Fixed layout sizes, so text never depends on the phone's width. Square is roomier so a two-line route still fits. */
const POSTER_WIDTH = { story: 360, square: 412, invoice: 360 } as const;
const POSTER_HEIGHT = { story: 640, square: 412, invoice: 640 } as const;

function PosterFoot() {
  return (
    <View style={styles.foot}>
      <Text allowFontScaling={false} style={styles.hook}>
        {Copy.appName} · {Copy.shareHook}
      </Text>
      <Text allowFontScaling={false} style={styles.disclaimer}>
        {Copy.disclaimer}
      </Text>
    </View>
  );
}

function SceneArt({ poster, format }: { poster: Poster; format: 'story' | 'square' }) {
  const story = format === 'story';
  const width = POSTER_WIDTH[format];
  return (
    <View style={[styles.poster, { width, height: POSTER_HEIGHT[format] }, story && styles.story]}>
      <JamScene
        width={width}
        sign={poster.sign}
        compact={!story}
        braking={poster.owed}
        style={styles.scene}
        contentStyle={story ? styles.storyContent : styles.squareContent}>
        <View style={styles.headRow}>
          <Text allowFontScaling={false} style={[styles.headline, story && styles.storyHeadline]}>
            {poster.headline.join(story ? '\n' : ' ')}
          </Text>
          {poster.owed ? <DueStamp size={story ? 1.15 : 0.8} color={Colors.dark.stamp} /> : null}
        </View>
        <Amount value={poster.amount} width={width - 48} max={story ? 116 : 96} color={Road.yellow} />
        {(story ? poster.lines : poster.lines.slice(0, 1)).map((line) => (
          <Text key={line} allowFontScaling={false} style={styles.line}>
            {line}
          </Text>
        ))}
        {story && poster.owed ? (
          <Text allowFontScaling={false} style={styles.pay}>
            {Copy.payUp}
          </Text>
        ) : null}
      </JamScene>
      <PosterFoot />
    </View>
  );
}

/** The bill itself, cut down to what is readable in a story. */
function InvoiceArt({ poster }: { poster: Poster }) {
  const { title, entries, lines } = poster.invoice;
  const width = POSTER_WIDTH.invoice;
  return (
    <View style={[styles.poster, styles.story, styles.desk, { width, height: POSTER_HEIGHT.invoice }]}>
      <View style={styles.paper}>
        <View style={styles.headRow}>
          <View style={styles.flex}>
            <Text allowFontScaling={false} style={styles.paperBrand}>
              {Copy.appName} · {Copy.appNameKannada}
            </Text>
            <Text allowFontScaling={false} style={styles.paperTitle}>
              {title}
            </Text>
          </View>
          {poster.owed ? <DueStamp size={0.95} /> : null}
        </View>

        {entries.map(({ label, value }) => (
          <View key={label} style={styles.entry}>
            <Text allowFontScaling={false} style={styles.entryLabel}>
              {label}
            </Text>
            <Text allowFontScaling={false} style={styles.entryValue}>
              {value}
            </Text>
          </View>
        ))}

        <View style={styles.paperLines}>
          {lines.map(({ label, amount }) => (
            <View key={label} style={styles.paperLine}>
              <Text allowFontScaling={false} numberOfLines={1} style={styles.paperLabel}>
                {label}
              </Text>
              <Text allowFontScaling={false} style={styles.paperAmount}>
                {amount}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.total}>
          <Text allowFontScaling={false} style={styles.totalLabel}>
            Total due
          </Text>
          <Amount value={poster.amount} width={width - 88} max={64} color={Road.ink} />
        </View>
        <Text allowFontScaling={false} style={styles.paperPay}>
          {poster.owed ? Copy.payUp : Copy.clearRideNote}
        </Text>
      </View>
      <PosterFoot />
    </View>
  );
}

function PosterArt({ poster, format }: { poster: Poster; format: ShareFormat }) {
  return format === 'invoice' ? <InvoiceArt poster={poster} /> : <SceneArt poster={poster} format={format} />;
}

type SharePosterProps = {
  poster: Poster;
  format: ShareFormat;
  previewHeight: number;
  /** Attached to the full-size copy that gets exported. */
  captureRef: RefObject<ViewInstance | null>;
};

/** A small preview to look at, plus a full-size copy off screen to export. */
export function SharePoster({ poster, format, previewHeight, captureRef }: SharePosterProps) {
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
  flex: { flex: 1 },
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
  // Takes what the footer leaves. The jam crops at the bottom when text runs long.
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
  foot: {
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  hook: {
    color: Road.white,
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  disclaimer: {
    color: Road.onAsphalt,
    fontFamily: Fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'center',
  },
  desk: {
    justifyContent: 'space-between',
  },
  paper: {
    backgroundColor: InvoicePaper.background,
    marginHorizontal: 22,
    marginTop: 12,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 16,
  },
  paperBrand: {
    color: InvoicePaper.muted,
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    lineHeight: 19,
  },
  paperTitle: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
  },
  entry: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: InvoicePaper.rule,
  },
  entryLabel: {
    width: 58,
    color: InvoicePaper.muted,
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
  entryValue: {
    flex: 1,
    color: InvoicePaper.ink,
    fontFamily: Fonts.monoBold,
    fontSize: 13,
    lineHeight: 18,
  },
  paperLines: {
    borderTopWidth: 2,
    borderTopColor: InvoicePaper.ink,
    paddingVertical: 8,
  },
  paperLine: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 3,
  },
  paperLabel: {
    flex: 1,
    color: InvoicePaper.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 20,
  },
  paperAmount: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.monoBold,
    fontSize: 15,
    lineHeight: 20,
  },
  total: {
    backgroundColor: Road.yellow,
    marginHorizontal: -22,
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 4,
  },
  totalLabel: {
    color: Road.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    lineHeight: 18,
  },
  paperPay: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.display,
    fontSize: 23,
    lineHeight: 27,
    marginTop: 12,
  },
});
