import {
  applySamplesToSession,
  createRideSession,
  elapsedSeconds,
  isGpsLost,
  isMovingAgain,
  pauseSession,
  resumeSession,
} from '@/lib/ride-session';
import { stopsFromSamples } from '@/lib/stops';
import type { GpsSample } from '@/lib/types';

const START = Date.parse('2026-12-01T03:30:00.000Z');
const at = (seconds: number) => START + seconds * 1000;
const KENGERI = { latitude: 12.8, longitude: 77.5 };
const HEBBAL = { latitude: 13.0358, longitude: 77.597 };

/** Standing still, a reading every 3 seconds. */
function still(from: number, to: number, where = KENGERI): GpsSample[] {
  const samples: GpsSample[] = [];
  for (let second = from; second <= to; second += 3) {
    samples.push({ ...where, accuracy: 5, speedMps: 0, timestamp: at(second) });
  }
  return samples;
}

const started = () => createRideSession(new Date(START).toISOString());

describe('pausing a ride', () => {
  it('bills the time around a pause but not the pause, its distance, or late readings', () => {
    let session = applySamplesToSession(started(), still(0, 120));
    session = pauseSession(session, at(120));
    session = applySamplesToSession(session, still(123, 600));
    expect(session.stuckSeconds).toBe(120);

    session = resumeSession(session, at(720));
    // The phone hands over a position from during the pause before the live ones.
    session = applySamplesToSession(session, [...still(500, 500), ...still(723, 903, HEBBAL)]);
    expect(session.stuckSeconds).toBe(120 + 180);
    expect(session.distanceKm).toBe(0);
    expect(session.pausedSeconds).toBe(600);

    const stops = stopsFromSamples(session.samples, []);
    expect(stops.map((stop) => [stop.name, stop.stuckSeconds])).toEqual([
      ['Hebbal', 180],
      [undefined, 120],
    ]);
    expect(stops[0].at).toBe(new Date(at(723)).toISOString());
  });

  it('leaves pauses out of the ride time and adds up several', () => {
    let session = pauseSession(started(), at(60));
    expect(elapsedSeconds(session, at(500))).toBe(60);
    session = resumeSession(session, at(160));
    expect(elapsedSeconds(session, at(200))).toBe(100);
    session = resumeSession(pauseSession(session, at(200)), at(230));
    expect(session.pausedSeconds).toBe(130);
    expect(elapsedSeconds(session, at(260))).toBe(130);
  });

  it('ignores a second pause or resume', () => {
    const session = pauseSession(started(), at(60));
    expect(pauseSession(session, at(90))).toBe(session);
    const running = resumeSession(session, at(90));
    expect(resumeSession(running, at(120))).toBe(running);
  });

  it('notices the user setting off again, but not riding on after pausing or one stray reading', () => {
    const riding = (from: number, to: number) => still(from, to).map((sample) => ({ ...sample, speedMps: 8 }));
    let session = applySamplesToSession(pauseSession(started(), at(60)), riding(63, 120));
    expect(isMovingAgain(session)).toBe(false);
    session = applySamplesToSession(session, [...still(123, 180), ...riding(183, 183), ...still(186, 200)]);
    expect(isMovingAgain(session)).toBe(false);
    session = applySamplesToSession(session, [...riding(300, 315), ...still(318, 400)]);
    expect(isMovingAgain(session)).toBe(true);
    expect([session.stuckSeconds, session.distanceKm, session.samples.length]).toEqual([0, 0, 0]);

    session = resumeSession(session, at(420));
    expect(isMovingAgain(session)).toBe(false);
    expect(isMovingAgain(pauseSession(session, at(430)))).toBe(false);
  });
});

describe('losing GPS', () => {
  it('does not bill the silence, on the meter or at any stop', () => {
    const session = applySamplesToSession(started(), [...still(0, 120), ...still(1320, 1440)]);
    expect(session.stuckSeconds).toBe(240);
    expect(stopsFromSamples(session.samples, [])[0].stuckSeconds).toBe(240);
  });

  it('still bills a short gap', () => {
    expect(applySamplesToSession(started(), [...still(0, 30), ...still(75, 90)]).stuckSeconds).toBe(90);
  });

  it('is noticed after a minute, but not before the first fix or during a pause', () => {
    const session = applySamplesToSession(started(), still(0, 30));
    expect(isGpsLost(session, at(80))).toBe(false);
    expect(isGpsLost(session, at(100))).toBe(true);
    expect(isGpsLost(started(), at(600))).toBe(false);
    expect(isGpsLost(pauseSession(session, at(40)), at(600))).toBe(false);
  });
});

describe('what the screen says', () => {
  const moving = (second: number) => ({ ...still(second, second)[0], speedMps: 5 });

  it('holds steady through a crawl while the meter bills every reading', () => {
    const session = applySamplesToSession(started(), [...still(0, 30), moving(33), moving(36), ...still(39, 45)]);
    expect(session.stuck).toBe(true);
    expect(session.stuckSeconds).toBe(39);
  });

  it('changes once the road really does', () => {
    const session = applySamplesToSession(started(), [...still(0, 30), moving(33), moving(36), moving(39)]);
    expect(session.stuck).toBe(false);
    expect(applySamplesToSession(started(), [moving(0)]).stuck).toBe(false);
  });
});
