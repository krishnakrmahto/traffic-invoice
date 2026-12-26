import { GPS_LOST_MS, MOVING_AGAIN_READINGS, STATE_CHANGE_READINGS } from '@/constants/copy';
import { isAccuracyUsable, isStuckSample, shouldAcceptSample, tickMeter } from '@/lib/ride-meter';
import type { GpsSample } from '@/lib/types';

export type RideSessionSample = {
  sample: GpsSample;
  stuck: boolean;
  /** First reading after a pause. The time before it belongs to nobody. */
  afterPause?: boolean;
};

export type RideSession = {
  active: true;
  startedAt: string;
  stuckSeconds: number;
  distanceKm: number;
  lastSample: GpsSample | null;
  lastAcceptedAt: number | null;
  samples: RideSessionSample[];
  /** What the screens say. Follows the readings a moment later, so a crawl does not flicker. */
  stuck: boolean;
  /** Readings in a row that disagree with what the screens say. */
  changingReadings: number;
  speedMps: number | null;
  backgroundTracking: boolean;
  /** Set while the user has paused the ride. */
  pausedAt: string | null;
  /** Finished pauses only. */
  pausedSeconds: number;
  resumedAt: string | null;
  /** Moving readings in a row during a pause. Null until the phone has stood still once. */
  movingReadings: number | null;
};

export function createRideSession(startedAt = new Date().toISOString()): RideSession {
  return {
    active: true,
    startedAt,
    stuckSeconds: 0,
    distanceKm: 0,
    lastSample: null,
    lastAcceptedAt: null,
    samples: [],
    stuck: false,
    changingReadings: 0,
    speedMps: null,
    backgroundTracking: false,
    pausedAt: null,
    pausedSeconds: 0,
    resumedAt: null,
    movingReadings: null,
  };
}

/** Length of the ride so far, without the pauses. */
export function elapsedSeconds(session: RideSession, now = Date.now()): number {
  const end = session.pausedAt ? Date.parse(session.pausedAt) : now;
  return Math.max(0, Math.floor((end - Date.parse(session.startedAt)) / 1000 - session.pausedSeconds));
}

/** Had a fix, then lost it. The silence is not billed. */
export function isGpsLost(session: RideSession, now = Date.now()): boolean {
  return !session.pausedAt && session.lastSample != null && now - session.lastSample.timestamp > GPS_LOST_MS;
}

export function pauseSession(session: RideSession, now = Date.now()): RideSession {
  if (session.pausedAt) {
    return session;
  }
  return {
    ...session,
    pausedAt: new Date(now).toISOString(),
    // Without a last reading, neither the time nor the distance of the pause can be counted.
    lastSample: null,
    stuck: false,
    speedMps: null,
    movingReadings: null,
  };
}

export function resumeSession(session: RideSession, now = Date.now()): RideSession {
  if (!session.pausedAt) {
    return session;
  }
  return {
    ...session,
    pausedAt: null,
    pausedSeconds: session.pausedSeconds + Math.max(0, (now - Date.parse(session.pausedAt)) / 1000),
    resumedAt: new Date(now).toISOString(),
  };
}

/** Phones can hand over an old position first, so readings from before the resume are left out. */
function isFromPause(session: RideSession, sample: GpsSample): boolean {
  return session.resumedAt != null && sample.timestamp < Date.parse(session.resumedAt);
}

/** Whether the user has set off again without resuming. Stays true, since the next jam looks like standing still. */
export function isMovingAgain(session: RideSession): boolean {
  return session.pausedAt != null && (session.movingReadings ?? 0) >= MOVING_AGAIN_READINGS;
}

function watchPause(session: RideSession, sample: GpsSample): RideSession {
  if (isMovingAgain(session) || !isAccuracyUsable(sample.accuracy)) {
    return session;
  }
  const count = session.movingReadings;
  const movingReadings = isStuckSample(sample, null) ? 0 : count == null ? null : count + 1;
  return movingReadings === count ? session : { ...session, movingReadings };
}

export function applySampleToSession(session: RideSession, sample: GpsSample): RideSession {
  if (session.pausedAt) {
    return watchPause(session, sample);
  }
  if (isFromPause(session, sample) || !shouldAcceptSample(sample, session.lastAcceptedAt)) {
    return session;
  }
  const tick = tickMeter(sample, session.lastSample);
  const changingReadings = tick.stuck === session.stuck ? 0 : session.changingReadings + 1;
  const changed = session.lastSample == null || changingReadings >= STATE_CHANGE_READINGS;
  const afterPause = session.lastSample == null && session.samples.length > 0;
  return {
    ...session,
    lastSample: sample,
    lastAcceptedAt: sample.timestamp,
    samples: [...session.samples, { sample, stuck: tick.stuck, ...(afterPause ? { afterPause } : {}) }],
    stuckSeconds: session.stuckSeconds + tick.stuckSecondsDelta,
    distanceKm: session.distanceKm + tick.distanceKmDelta,
    stuck: changed ? tick.stuck : session.stuck,
    changingReadings: changed ? 0 : changingReadings,
    speedMps: sample.speedMps,
  };
}

export function applySamplesToSession(session: RideSession, samples: GpsSample[]): RideSession {
  return samples.reduce(applySampleToSession, session);
}
