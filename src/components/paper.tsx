import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Copy } from '@/constants/copy';
import { Fonts, InvoicePaper } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BITES = 22;

/** A slip torn off a bill book. */
export function Paper({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.paper}>
      {children}
      <View style={styles.tear}>
        {Array.from({ length: BITES }, (_, index) => (
          <View key={index} style={[styles.bite, { backgroundColor: theme.background }]} />
        ))}
      </View>
    </View>
  );
}

export function PaperHead({ title, stamp }: { title: string; stamp?: ReactNode }) {
  return (
    <View style={styles.head}>
      <View style={styles.headText}>
        <Text style={styles.brand}>
          {Copy.appName} · {Copy.appNameKannada}
        </Text>
        <Text style={styles.title}>{title}</Text>
      </View>
      {stamp}
    </View>
  );
}

/** Printed label, typewritten entry. The way a government form gets filled in. */
export function PaperEntry({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.entry}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

type PaperLineProps = {
  label: string;
  detail?: string;
  amount: string;
  /** Underlines the label and makes the whole line a button. */
  onPress?: () => void;
};

export function PaperLine({ label, detail, amount, onPress }: PaperLineProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.line, { opacity: pressed ? 0.5 : 1 }]}>
      <View style={styles.lineText}>
        <Text style={[styles.lineLabel, onPress && styles.tappable]}>{label}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <Text style={styles.amount}>{amount}</Text>
    </Pressable>
  );
}

export function PaperSmall({ children }: { children: ReactNode }) {
  return <Text style={styles.small}>{children}</Text>;
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: InvoicePaper.background,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 30,
  },
  tear: {
    position: 'absolute',
    left: -4,
    right: -4,
    bottom: -5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bite: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 16,
  },
  headText: {
    flex: 1,
  },
  brand: {
    color: InvoicePaper.muted,
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    lineHeight: 22,
  },
  title: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.display,
    fontSize: 46,
    lineHeight: 48,
  },
  entry: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: InvoicePaper.rule,
  },
  label: {
    width: 74,
    color: InvoicePaper.muted,
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 20,
  },
  value: {
    flex: 1,
    color: InvoicePaper.ink,
    fontFamily: Fonts.monoBold,
    fontSize: 15,
    lineHeight: 20,
  },
  line: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 6,
  },
  lineText: {
    flex: 1,
  },
  lineLabel: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    lineHeight: 21,
  },
  tappable: {
    textDecorationLine: 'underline',
  },
  detail: {
    color: InvoicePaper.muted,
    fontFamily: Fonts.mono,
    fontSize: 14,
    lineHeight: 19,
  },
  amount: {
    color: InvoicePaper.ink,
    fontFamily: Fonts.monoBold,
    fontSize: 16,
    lineHeight: 21,
  },
  small: {
    color: InvoicePaper.muted,
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
});
