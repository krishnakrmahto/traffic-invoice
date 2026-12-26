import { bubbleContent } from '@/lib/ride-bubble';
import { createRideSession, pauseSession, type RideSession } from '@/lib/ride-session';
import { DEFAULT_PROFILE } from '@/lib/storage';
import type { BubbleTime } from '@/lib/types';

jest.mock('@/global.css', () => ({}));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const START = Date.parse('2026-12-01T03:30:00.000Z');
const NOW = START + 42 * 60_000;

function session(overrides: Partial<RideSession> = {}): RideSession {
  return {
    ...createRideSession(new Date(START).toISOString()),
    lastSample: { latitude: 12.9, longitude: 77.6, accuracy: 5, speedMps: 0, timestamp: NOW },
    backgroundTracking: true,
    stuck: true,
    stuckSeconds: 15 * 60 + 40,
    ...overrides,
  };
}

const profile = (bubbleTime: BubbleTime) => ({ ...DEFAULT_PROFILE, annualCtc: 2_400_000, bubbleTime });

describe('bubbleContent', () => {
  it('shows the chosen time and always says which one it is', () => {
    expect(bubbleContent(session(), profile('stuck'), NOW)?.detail).toBe('15 min stuck');
    expect(bubbleContent(session(), profile('ride'), NOW)?.detail).toBe('42 min ride');
    expect(bubbleContent(session(), profile('none'), NOW)?.detail).toBeUndefined();
    expect(bubbleContent(session({ stuckSeconds: 3_900 }), profile('stuck'), NOW)?.detail).toBe('1 h 5 min stuck');
  });

  it('changes colour with the ride and reads out the state', () => {
    const stuck = bubbleContent(session(), profile('stuck'), NOW);
    const moving = bubbleContent(session({ stuck: false }), profile('stuck'), NOW);
    expect(stuck?.background).not.toBe(moving?.background);
    expect(moving?.label).toBe(`Traffic Bill, ${moving?.amount}, 15 min stuck, Moving`);
  });

  it('says Paused whatever time was chosen, and expects no updates', () => {
    const paused = pauseSession(session(), NOW);
    const content = bubbleContent(paused, profile('none'), NOW);
    expect(content?.detail).toBe('Paused');
    expect(content?.label).toBe(`Traffic Bill, ${content?.amount}, Paused`);
    expect(content?.staleDetail).toBeUndefined();
  });

  it('stays hidden without a ride, or when the ride is not tracked in the background', () => {
    expect(bubbleContent(null, profile('stuck'), NOW)).toBeNull();
    expect(bubbleContent(session({ backgroundTracking: false }), profile('stuck'), NOW)).toBeNull();
  });

  it('stays hidden when turned off', () => {
    expect(bubbleContent(session(), { ...profile('stuck'), bubbleOn: false }, NOW)).toBeNull();
  });

  it('says so when GPS is lost, instead of the last thing it knew', () => {
    const content = bubbleContent(session(), profile('stuck'), NOW + 90_000);
    expect(content?.detail).toBe('No GPS');
    expect(content?.background).not.toBe(bubbleContent(session(), profile('stuck'), NOW)?.background);
  });

  it('offers to resume only while GPS is still on', () => {
    const labels = (item: RideSession) => {
      const content = bubbleContent(item, profile('stuck'), NOW);
      return [content?.paused, content?.pauseLabel, content?.openLabel];
    };
    const paused = pauseSession(session(), NOW);
    expect(labels(session())).toEqual([false, 'Pause', 'Open ride']);
    expect(labels(paused)).toEqual([true, 'Resume', 'Open ride']);
    expect(labels({ ...paused, backgroundTracking: false })).toEqual([true, undefined, 'Open to resume']);
  });

  it('asks to resume once the user is moving again', () => {
    const content = bubbleContent({ ...pauseSession(session(), NOW), movingReadings: 5 }, profile('none'), NOW);
    expect(content?.detail).toBe('Moving. Resume?');
    expect(content?.background).not.toBe(bubbleContent(pauseSession(session(), NOW), profile('none'), NOW)?.background);
  });
});
