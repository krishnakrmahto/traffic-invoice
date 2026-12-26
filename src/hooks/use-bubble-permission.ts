import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { RideBubble } from '../../modules/ride-bubble';

/** Whether the bubble can be shown. Checked again whenever the user comes back from Android settings. */
export function useBubblePermission() {
  const [allowed, setAllowed] = useState(() => RideBubble?.isAllowed() ?? false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setAllowed(RideBubble?.isAllowed() ?? false);
      }
    });
    return () => subscription.remove();
  }, []);

  return {
    supported: RideBubble != null,
    allowed,
    // A few phones have no such screen, so fall back to the app's own settings page.
    ask: () => void RideBubble?.openPermissionSettings().catch(() => Linking.openSettings()),
  };
}
