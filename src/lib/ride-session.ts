import { shouldAcceptSample, tickMeter } from '@/lib/ride-meter';
import type { GpsSample } from '@/lib/types';

export type RideSessionSample = {
  sample: GpsSample;
  stuck: boolean;
};

export type RideSession = {
  active: true;
  startedAt: string;
  stuckSeconds: number;
  distanceKm: number;
  lastSample: GpsSample | null;
  lastAcceptedAt: number | null;
  samples: RideSessionSample[];
  stuck: boolean;
  speedMps: number | null;
  backgroundTracking: boolean;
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
    speedMps: null,
    backgroundTracking: false,
  };
}

export function elapsedSeconds(startedAt: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - Date.parse(startedAt)) / 1000));
}

export function applySampleToSession(session: RideSession, sample: GpsSample): RideSession {
  if (!shouldAcceptSample(sample, session.lastAcceptedAt)) {
    return session;
  }
  const tick = tickMeter(sample, session.lastSample);
  return {
    ...session,
    lastSample: sample,
    lastAcceptedAt: sample.timestamp,
    samples: [...session.samples, { sample, stuck: tick.stuck }],
    stuckSeconds: session.stuckSeconds + tick.stuckSecondsDelta,
    distanceKm: session.distanceKm + tick.distanceKmDelta,
    stuck: tick.stuck,
    speedMps: sample.speedMps,
  };
}

export function applySamplesToSession(session: RideSession, samples: GpsSample[]): RideSession {
  return samples.reduce(applySampleToSession, session);
}
