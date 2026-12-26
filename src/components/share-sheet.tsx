import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type ViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SharePoster, type ShareFormat } from '@/components/share-poster';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Copy } from '@/constants/copy';
import { MaxContentWidth, Radius, ScreenPadding, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Poster } from '@/lib/poster';
import { captureAndShare, copyShareCaption, SOCIAL_SIZE, STORY_HEIGHT, STORY_WIDTH } from '@/lib/share';

const FORMATS = [
  { id: 'story', label: 'Story' },
  { id: 'square', label: 'Square' },
  { id: 'invoice', label: 'Invoice' },
] as const;

const DETAILS = [
  { id: 'private', label: 'Amount only' },
  { id: 'details', label: 'Time and places' },
] as const;

type ShareSheetProps = {
  visible: boolean;
  title: string;
  /** Built here, so the image and the caption always show the same amount of detail. */
  posterFor: (details: boolean) => Poster;
  captionFor: (details: boolean) => string;
  onClose: () => void;
};

/** One sheet for bills and rides. Shares nothing that gives away a salary until the user asks it to. */
export function ShareSheet({ visible, title, posterFor, captionFor, onClose }: ShareSheetProps) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const captureRef = useRef<ViewInstance>(null);
  const [format, setFormat] = useState<ShareFormat>('story');
  const [detail, setDetail] = useState<(typeof DETAILS)[number]['id']>('private');
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  const previewHeight = Math.min(format === 'square' ? 260 : 400, height * 0.44);
  const details = detail === 'details';
  const caption = captionFor(details);

  const copy = async () => {
    setError('');
    try {
      await copyShareCaption(caption);
      setCopied(caption);
    } catch (copyError) {
      setError(copyError instanceof Error ? copyError.message : 'Could not copy the caption.');
    }
  };

  const share = async () => {
    setError('');
    try {
      await captureAndShare(
        captureRef,
        caption,
        format === 'square'
          ? { width: SOCIAL_SIZE, height: SOCIAL_SIZE }
          : { width: STORY_WIDTH, height: STORY_HEIGHT },
      );
    } catch (shareError) {
      setError(shareError instanceof Error ? shareError.message : 'Could not share the image.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel="Close" style={styles.dismiss} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: theme.background }]}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.titleRow}>
              <ThemedText type="subtitle">{title}</ThemedText>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={onClose} style={styles.close}>
                <ThemedText type="bold">Close</ThemedText>
              </Pressable>
            </View>

            <SharePoster
              poster={posterFor(details)}
              format={format}
              previewHeight={previewHeight}
              captureRef={captureRef}
            />

            <Segmented label="Shape" options={FORMATS} value={format} onChange={setFormat} />
            <Segmented
              label={Copy.shareDetailsLabel}
              options={DETAILS}
              value={detail}
              onChange={setDetail}
              hint={details ? Copy.shareDetailsHint : Copy.sharePrivateHint}
            />

            <View style={[styles.caption, { borderColor: theme.rule }]}>
              <ThemedText type="small">{caption}</ThemedText>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => void copy()} style={styles.copy}>
                <ThemedText type="smallBold">{Copy.copyCaption}</ThemedText>
              </Pressable>
            </View>
            {copied === caption ? (
              <ThemedText type="small" themeColor="signal" accessibilityLiveRegion="polite">
                {Copy.captionCopied}
              </ThemedText>
            ) : null}
          </ScrollView>
          <View style={styles.actions}>
            {error ? (
              <ThemedText type="smallBold" themeColor="stamp" accessibilityLiveRegion="assertive">
                {error}
              </ThemedText>
            ) : null}
            <Button label={Copy.shareImage} onPress={() => void share()} />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,12,11,0.6)',
    justifyContent: 'flex-end',
  },
  dismiss: {
    flex: 1,
    minHeight: 48,
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexShrink: 1,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
  },
  content: {
    paddingHorizontal: ScreenPadding,
    paddingBottom: Spacing.three,
    gap: Spacing.three,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.three,
  },
  close: {
    minHeight: 40,
    justifyContent: 'center',
  },
  caption: {
    borderWidth: 1.5,
    borderRadius: Radius.md,
    padding: Spacing.three,
    paddingBottom: Spacing.one,
  },
  copy: {
    minHeight: 40,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  actions: {
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
});
