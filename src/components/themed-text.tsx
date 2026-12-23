import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'bold' | 'title' | 'display' | 'subtitle' | 'small' | 'smallBold' | 'amount';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  default: {
    fontFamily: Fonts.sans,
    fontSize: 17,
    lineHeight: 24,
  },
  bold: {
    fontFamily: Fonts.sansBold,
    fontSize: 17,
    lineHeight: 24,
  },
  small: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 21,
  },
  smallBold: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    lineHeight: 21,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 44,
    lineHeight: 44,
  },
  display: {
    fontFamily: Fonts.display,
    fontSize: 36,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 28,
  },
  amount: {
    fontFamily: Fonts.display,
    fontSize: 26,
    lineHeight: 30,
  },
});
