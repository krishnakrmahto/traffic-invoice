import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';

import { loadRideSession } from '@/lib/ride-session-store';
import type { RideSession } from '@/lib/ride-session';

const POLL_MS = 2000;

/** The ride in progress, for screens outside the live ride. */
export function useActiveRide(): RideSession | null {
  const pathname = usePathname();
  const [session, setSession] = useState<RideSession | null>(null);
  const poll = session != null && pathname !== '/ride';

  useEffect(() => {
    let cancelled = false;
    const read = () => {
      void loadRideSession().then((next) => {
        if (!cancelled) {
          setSession(next);
        }
      });
    };
    read();
    const timer = poll ? setInterval(read, POLL_MS) : undefined;
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [pathname, poll]);

  return session;
}
