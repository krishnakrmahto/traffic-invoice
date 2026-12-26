import '@/global.css';


/** A Bengaluru road after dark. Yellow means money, green means moving, red means braking or due. */
export const Road = {
  yellow: '#FFC60A',
  green: '#0B6B40',
  ink: '#141716',
  inkOnYellow: '#3B3100',
  onGreen: '#D3EADD',
  rubber: '#1E2220',
  asphalt: '#141716',
  onAsphalt: '#A9B1AB',
  post: '#4A524E',
  white: '#FAFBF7',
  lampOn: '#FF2D20',
  lampOff: '#6B1712',
  indicator: '#FF9A1F',
} as const;

export const Colors = {
  light: {
    text: '#141716',
    background: '#ECEEE9',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#DCE0D9',
    textSecondary: '#565D58',
    stamp: '#C8102E',
    rule: '#C9CEC6',
    /** Edges of things to type in, which have to be easier to see than a rule. */
    field: '#757D77',
    signal: '#0B6B40',
    action: '#141716',
    onAction: '#FFFFFF',
  },
  dark: {
    text: '#F1F4EF',
    background: '#0F1211',
    backgroundElement: '#1A1E1C',
    backgroundSelected: '#2B312E',
    textSecondary: '#A9B1AB',
    stamp: '#FF6A5E',
    rule: '#353C38',
    field: '#6F7873',
    signal: '#56C98F',
    action: '#F1F4EF',
    onAction: '#141716',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Printed documents keep the same colours in light and dark mode. */
export const InvoicePaper = {
  background: '#FBFBF7',
  ink: '#161918',
  muted: '#5A605C',
  rule: '#C9CDC6',
  stamp: '#C8102E',
} as const;

type MeterPalette = { background: string; text: string; muted: string; amount: string };

/** The whole live ride screen changes colour, so the state reads from the corner of an eye. */
export const Meter: Record<'light' | 'dark', Record<'stuck' | 'moving' | 'waiting', MeterPalette>> = {
  light: {
    stuck: { background: '#A81219', text: '#FFFFFF', muted: '#FFD9D6', amount: '#FFD02E' },
    moving: { background: Road.green, text: '#FFFFFF', muted: Road.onGreen, amount: '#FFFFFF' },
    waiting: { background: '#2B312E', text: '#FFFFFF', muted: '#C2C9C4', amount: '#FFFFFF' },
  },
  dark: {
    stuck: { background: '#2A0809', text: '#FF9C92', muted: '#D3A29D', amount: Road.yellow },
    moving: { background: '#07140D', text: '#8EDDB2', muted: '#8DB39D', amount: '#8EDDB2' },
    waiting: { background: '#0F1211', text: '#F1F4EF', muted: '#A9B1AB', amount: '#F1F4EF' },
  },
};

/** One family per weight. Native platforms do not pick weights out of a variable font. */
export const Fonts = {
  sans: 'Anek-Medium',
  sansBold: 'Anek-Bold',
  display: 'AnekCondensed-ExtraBold',
  condensed: 'AnekCondensed-SemiBold',
  mono: 'CourierPrime-Regular',
  monoBold: 'CourierPrime-Bold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 22,
} as const;

/** Below this window height the traffic scene gets shorter to keep actions on screen. */
export const ShortScreen = 720;
export const MaxContentWidth = 480;
export const ScreenPadding = 20;
export const MinTouchTarget = 48;
