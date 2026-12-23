import { type PropsWithChildren, type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, ScreenPadding, Spacing } from '@/constants/theme';

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  style?: ViewStyle;
  /** Overrides the theme background, for the road and live meter screens. */
  background?: string;
  footer?: ReactNode;
  scrollRef?: RefObject<ScrollViewInstance | null>;
  /** Tab screens sit above the tab bar, which already covers the bottom inset. */
  tabBar?: boolean;
}>;

export function Screen({
  children,
  scroll = true,
  style,
  background,
  footer,
  scrollRef,
  tabBar = false,
}: ScreenProps) {
  const edges: Edge[] = tabBar ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom'];
  const content = <View style={[styles.inner, !scroll && styles.fill, style]}>{children}</View>;

  return (
    <ThemedView style={[styles.flex, background ? { backgroundColor: background } : null]}>
      <SafeAreaView style={styles.flex} edges={edges}>
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {content}
          </ScrollView>
        ) : (
          content
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fill: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingBottom: Spacing.five,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.three,
    gap: Spacing.four,
  },
  footer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
});
