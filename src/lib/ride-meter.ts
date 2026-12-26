import {
  GPS_LOST_MS,
  GPS_SAMPLE_MS,
  MAX_GPS_ACCURACY_M,
  STUCK_DISTANCE_M,
  STUCK_SPEED_KMH,
} from '@/constants/copy';
import { haversineMeters } from '@/lib/junctions';
import type { GpsSample } from '@/lib/types';

export function isAccuracyUsable(accuracy: number | null): boolean {
  return accuracy == null || accuracy <= MAX_GPS_ACCURACY_M;
}

export function speedKmh(speedMps: number | null): number | null {
  if (speedMps == null || speedMps < 0) {
    return null;
  }
  return speedMps * 3.6;
}

export function isStuckSample(current: GpsSample, previous: GpsSample | null): boolean {
  const kmh = speedKmh(current.speedMps);
  if (kmh != null) {
    return kmh < STUCK_SPEED_KMH;
  }
  if (!previous) {
    return true;
  }
  const moved = haversineMeters(
    previous.latitude,
    previous.longitude,
    current.latitude,
    current.longitude,
  );
  return moved < STUCK_DISTANCE_M;
}

export function shouldAcceptSample(sample: GpsSample, previousAcceptedAt: number | null): boolean {
  if (!isAccuracyUsable(sample.accuracy)) {
    return false;
  }
  if (previousAcceptedAt == null) {
    return true;
  }
  return sample.timestamp - previousAcceptedAt >= GPS_SAMPLE_MS - 250;
}

/** Seconds between two readings. None after a long silence, because nobody knows what the road did meanwhile. */
export function measuredSeconds(current: GpsSample, previous: GpsSample): number {
  const gapMs = current.timestamp - previous.timestamp;
  return gapMs > GPS_LOST_MS ? 0 : Math.max(0, gapMs / 1000);
}

export type MeterTick = {
  stuck: boolean;
  stuckSecondsDelta: number;
  distanceKmDelta: number;
};

export function tickMeter(current: GpsSample, previous: GpsSample | null): MeterTick {
  const stuck = isStuckSample(current, previous);
  if (!previous) {
    return { stuck, stuckSecondsDelta: 0, distanceKmDelta: 0 };
  }
  const distanceKmDelta =
    haversineMeters(
      previous.latitude,
      previous.longitude,
      current.latitude,
      current.longitude,
    ) / 1000;
  return {
    stuck,
    stuckSecondsDelta: stuck ? measuredSeconds(current, previous) : 0,
    distanceKmDelta,
  };
}
