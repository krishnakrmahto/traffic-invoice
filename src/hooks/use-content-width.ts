import { useWindowDimensions } from 'react-native';

import { MaxContentWidth, ScreenPadding, ShortScreen } from '@/constants/theme';

/** Width available inside a Screen. */
export function useContentWidth(): number {
  const { width } = useWindowDimensions();
  return Math.min(width, MaxContentWidth) - ScreenPadding * 2;
}

export function useShortScreen(): boolean {
  return useWindowDimensions().height < ShortScreen;
}
