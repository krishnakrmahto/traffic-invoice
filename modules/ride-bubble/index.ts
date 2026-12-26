import { requireOptionalNativeModule, type NativeModule } from 'expo';

export type BubbleContent = {
  amount: string;
  detail?: string;
  /** Read out by screen readers. */
  label: string;
  background: string;
  amountColor: string;
  detailColor: string;
  /** Replaces the detail after a minute without an update. Leave out when none are expected. */
  staleDetail?: string;
  staleBackground: string;
  border: string;
  paused: boolean;
  /** Leave out when the ride can only be resumed from the app. */
  pauseLabel?: string;
  openLabel: string;
  buttonBackground: string;
  buttonTextColor: string;
};

type RideBubbleEvents = {
  onOpen: () => void;
  /** The user asked for this from the bubble. Nothing has changed yet. */
  onPauseChange: (event: { paused: boolean }) => void;
};

declare class RideBubbleModule extends NativeModule<RideBubbleEvents> {
  /** Whether "Display over other apps" is on. */
  isAllowed(): boolean;
  openPermissionSettings(): Promise<void>;
  /** Shows or refreshes the bubble. Does nothing while the app is in front. */
  update(content: BubbleContent): Promise<void>;
  hide(): Promise<void>;
}

/** Android only. Null on iPhone, on the web, in Expo Go, and in builds made before it was added. */
export const RideBubble = requireOptionalNativeModule<RideBubbleModule>('RideBubble');
