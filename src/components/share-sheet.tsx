import { type RefObject } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type ViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SharePoster, type Poster, type ShareFormat } from '@/components/share-poster';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Copy } from '@/constants/copy';
import { MaxContentWidth, Radius, ScreenPadding, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const FORMATS = [
  { id: 'story', label: 'Story' },
  { id: 'square', label: 'Square post' },
] as const;

type ShareSheetProps = {
  visible: boolean;
  poster: Poster;
  format: ShareFormat;
  caption: string;
  copied: boolean;
  error: string;
  cardRef: RefObject<ViewInstance | null>;
  onClose: () => void;
  onFormat: (format: ShareFormat) => void;
  onCopy: () => void;
  onShare: () => void;
};

export function ShareSheet({
  visible,
  poster,
  format,
  caption,
  copied,
  error,
  cardRef,
  onClose,
  onFormat,
  onCopy,
  onShare,
}: ShareSheetProps) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const previewHeight = Math.min(format === 'story' ? 400 : 260, height * 0.44);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel="Close" style={styles.dismiss} onPress={onClose} />
        <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: theme.background }]}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.titleRow}>
              <ThemedText type="subtitle">{Copy.shareCardTitle}</ThemedText>
              <Pressable accessibilityRole="button" hitSlop={12} onPress={onClose} style={styles.close}>
                <ThemedText type="bold">Close</ThemedText>
              </Pressable>
            </View>

            <SharePoster
              poster={poster}
              format={format}
              previewHeight={previewHeight}
              captureRef={cardRef}
            />

            <Segmented label="Shape" options={FORMATS} value={format} onChange={onFormat} />

            <View style={[styles.caption, { borderColor: theme.rule }]}>
              <ThemedText type="small">{caption}</ThemedText>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={onCopy} style={styles.copy}>
                <ThemedText type="smallBold">{Copy.copyCaption}</ThemedText>
              </Pressable>
            </View>
            {copied ? (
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
            <Button label={Copy.shareImage} onPress={onShare} />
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
