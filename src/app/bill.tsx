import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';
import Animated, { Keyframe, ReduceMotion } from 'react-native-reanimated';

import { BillCard } from '@/components/bill-card';
import { Screen } from '@/components/screen';
import { billPoster, type ShareFormat } from '@/components/share-poster';
import { ShareSheet } from '@/components/share-sheet';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Copy } from '@/constants/copy';
import { Road } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { useContentWidth } from '@/hooks/use-content-width';
import { billFromRides } from '@/lib/bill';
import { worstRecordedJunction } from '@/lib/junctions';
import { captureAndShare, copyShareCaption, SOCIAL_SIZE, STORY_HEIGHT, STORY_WIDTH } from '@/lib/share';
import { billShareCaption } from '@/lib/share-caption';

const Print = new Keyframe({
  0: { transform: [{ translateY: -560 }] },
  100: { transform: [{ translateY: 0 }] },
});

export default function BillScreen() {
  const { share: openShare } = useLocalSearchParams<{ share?: string }>();
  const width = useContentWidth();
  const { profile, rides } = useApp();
  const bill = billFromRides(rides, profile.workingHoursPerDay);
  const cardRef = useRef<ViewInstance>(null);
  const [shareOpen, setShareOpen] = useState(openShare === '1');
  const [format, setFormat] = useState<ShareFormat>('story');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  if (!bill) {
    return (
      <Screen>
        <ThemedText>{Copy.emptyHistory}</ThemedText>
        <Button label="Back home" onPress={() => router.replace('/(tabs)')} />
      </Screen>
    );
  }

  const printing = openShare !== '1';
  const caption = billShareCaption(bill);

  const copyCaption = async () => {
    setError('');
    try {
      await copyShareCaption(caption);
      setCopied(true);
    } catch (copyError) {
      setCopied(false);
      setError(copyError instanceof Error ? copyError.message : 'Could not copy the caption.');
    }
  };

  const share = async () => {
    setError('');
    try {
      await copyShareCaption(caption);
      setCopied(true);
      await captureAndShare(
        cardRef,
        caption,
        format === 'story'
          ? { width: STORY_WIDTH, height: STORY_HEIGHT }
          : { width: SOCIAL_SIZE, height: SOCIAL_SIZE },
      );
    } catch (shareError) {
      setError(shareError instanceof Error ? shareError.message : 'Could not share the bill.');
    }
  };

  return (
    <>
      <Screen footer={<Button label={Copy.shareImage} onPress={() => setShareOpen(true)} />}>
        <View>
          <View style={styles.slot} />
          <View style={styles.feed}>
            <Animated.View
              entering={printing ? Print.duration(600).reduceMotion(ReduceMotion.System) : undefined}>
              <BillCard bill={bill} width={width} from={profile.name} printing={printing} />
            </Animated.View>
          </View>
        </View>
      </Screen>

      <ShareSheet
        visible={shareOpen}
        poster={billPoster(bill, worstRecordedJunction(rides))}
        format={format}
        caption={caption}
        copied={copied}
        error={error}
        cardRef={cardRef}
        onClose={() => setShareOpen(false)}
        onFormat={setFormat}
        onCopy={() => void copyCaption()}
        onShare={() => void share()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  // The bill comes out of the meter's printer slot.
  slot: {
    height: 12,
    marginHorizontal: -8,
    borderRadius: 6,
    backgroundColor: Road.rubber,
    zIndex: 1,
  },
  feed: {
    marginTop: -6,
    overflow: 'hidden',
    paddingBottom: 6,
  },
});
