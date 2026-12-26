import { RideBubble, type BubbleContent } from '../../modules/ride-bubble';

import { Copy } from '@/constants/copy';
import { Meter, Road } from '@/constants/theme';
import { profileRideCost } from '@/lib/calculations';
import { formatDuration, formatInr } from '@/lib/format';
import { elapsedSeconds, isGpsLost, isMovingAgain, type RideSession } from '@/lib/ride-session';
import { loadRideSession, pauseRideSession, resumeRideSession } from '@/lib/ride-session-store';
import { loadProfile } from '@/lib/storage';
import type { Profile } from '@/lib/types';

function detailFor(session: RideSession, profile: Profile, now: number): string | undefined {
  if (session.pausedAt) {
    return isMovingAgain(session) ? Copy.bubbleMovingAgain : Copy.pausedWord;
  }
  if (isGpsLost(session, now)) {
    return Copy.bubbleStale;
  }
  // Always says which time it is, so a long ride never looks like it was all billed.
  return {
    stuck: `${formatDuration(session.stuckSeconds)} stuck`,
    ride: `${formatDuration(elapsedSeconds(session, now))} ride`,
    none: undefined,
  }[profile.bubbleTime];
}

/** What the bubble says, or null when there is nothing honest to show. */
export function bubbleContent(
  session: RideSession | null,
  profile: Profile,
  now = Date.now(),
): BubbleContent | null {
  // Without background tracking the total stops as soon as the app is left.
  if (!session || !profile.bubbleOn || (!session.pausedAt && !session.backgroundTracking)) {
    return null;
  }
  const state = session.pausedAt || !session.lastSample || isGpsLost(session, now) ? 'waiting' : session.stuck ? 'stuck' : 'moving';
  const word = session.pausedAt
    ? Copy.pausedWord
    : isGpsLost(session, now)
      ? Copy.bubbleStale
      : { waiting: Copy.waitingWord, stuck: Copy.stuckWord, moving: Copy.movingWord }[state];
  const amount = `₹${formatInr(profileRideCost(profile, session.stuckSeconds))}`;
  const detail = detailFor(session, profile, now);
  // Black on white is no state's colour, so it stands out from both running and paused.
  const palette = isMovingAgain(session)
    ? { background: Road.white, text: Road.ink, amount: Road.ink }
    : Meter.light[state];
  // Android only lets GPS start from inside the app, so it has to be on already to resume from here.
  const canResume = session.backgroundTracking;
  return {
    amount,
    detail,
    label: [Copy.appName, amount, detail === word ? undefined : detail, word].filter(Boolean).join(', '),
    background: palette.background,
    amountColor: palette.amount,
    detailColor: palette.text,
    staleDetail: session.pausedAt ? undefined : Copy.bubbleStale,
    staleBackground: Meter.light.waiting.background,
    border: isMovingAgain(session) ? Road.ink : Road.white,
    paused: session.pausedAt != null,
    pauseLabel: !session.pausedAt ? Copy.bubblePause : canResume ? Copy.bubbleResume : undefined,
    openLabel: session.pausedAt && !canResume ? Copy.bubbleOpenToResume : Copy.bubbleOpen,
    buttonBackground: Road.white,
    buttonTextColor: Road.ink,
  };
}

/** Matches the bubble to the ride. It must never get in the way of recording the ride itself. */
export async function syncRideBubble(): Promise<void> {
  if (!RideBubble) {
    return;
  }
  try {
    const [session, profile] = await Promise.all([loadRideSession(), loadProfile()]);
    const content = bubbleContent(session, profile);
    await (content ? RideBubble.update(content) : RideBubble.hide());
  } catch (error) {
    console.warn('Could not update the ride bubble', error);
  }
}

/** Outside React, so the buttons work even when the app's screens are gone. GPS stays on for resuming. */
RideBubble?.addListener('onPauseChange', ({ paused }) => {
  void (paused ? pauseRideSession() : resumeRideSession()).then(syncRideBubble);
});
