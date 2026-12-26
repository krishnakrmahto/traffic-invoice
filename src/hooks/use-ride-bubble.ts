import { router, usePathname } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncRideBubble } from '@/lib/ride-bubble';

import { RideBubble } from '../../modules/ride-bubble';

/** Shows the bubble when the app is left during a ride, and opens the ride when it is tapped. */
export function useRideBubble() {
  const pathname = usePathname();

  useEffect(() => {
    if (!RideBubble) {
      return;
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        void syncRideBubble();
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const subscription = RideBubble?.addListener('onOpen', () => {
      if (pathname !== '/ride') {
        router.push('/ride');
      }
    });
    return () => subscription?.remove();
  }, [pathname]);
}
