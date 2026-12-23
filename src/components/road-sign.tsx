import { StyleSheet, Text, View } from 'react-native';

import { Fonts, Road } from '@/constants/theme';

export type Sign = {
  text: string;
  /** City signs carry Kannada first. */
  kannada?: string;
  detail?: string;
};

/** The green overhead sign you stare at while nothing moves. */
export function RoadSign({ sign, compact = false }: { sign: Sign; compact?: boolean }) {
  return (
    <View style={styles.hung}>
      <View style={styles.hangers}>
        <View style={[styles.hanger, compact && styles.compactHanger]} />
        <View style={[styles.hanger, compact && styles.compactHanger]} />
      </View>
      <View style={styles.panel}>
        <View style={[styles.border, compact && styles.compactBorder]}>
          {sign.kannada ? (
            <Text style={styles.kannada} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {sign.kannada}
            </Text>
          ) : null}
          <Text style={styles.text} numberOfLines={2} maxFontSizeMultiplier={1.1}>
            {sign.text}
          </Text>
          {sign.detail ? (
            <Text style={styles.detail} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {sign.detail}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hung: {
    alignSelf: 'center',
    maxWidth: '92%',
    minWidth: 190,
  },
  hangers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
  },
  hanger: {
    width: 5,
    height: 18,
    backgroundColor: Road.post,
  },
  compactHanger: {
    height: 10,
  },
  panel: {
    backgroundColor: Road.green,
    borderRadius: 9,
    padding: 3,
  },
  border: {
    borderWidth: 2,
    borderColor: Road.white,
    borderRadius: 6,
    paddingHorizontal: 18,
    paddingVertical: 6,
    alignItems: 'center',
  },
  compactBorder: {
    paddingVertical: 2,
  },
  kannada: {
    color: Road.white,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 23,
  },
  text: {
    color: Road.white,
    fontFamily: Fonts.display,
    fontSize: 25,
    lineHeight: 29,
    textAlign: 'center',
  },
  detail: {
    color: Road.onGreen,
    fontFamily: Fonts.condensed,
    fontSize: 15,
    lineHeight: 20,
  },
});
