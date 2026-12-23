import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import { Platform, type ViewInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;
export const SOCIAL_SIZE = 1080;

type CaptureSize = {
  width: number;
  height: number;
};

export async function copyShareCaption(caption: string): Promise<void> {
  await Clipboard.setStringAsync(caption);
}

async function captureImage(
  viewRef: RefObject<ViewInstance | null>,
  size: CaptureSize,
  result: 'tmpfile' | 'data-uri',
): Promise<string> {
  return captureRef(viewRef, {
    format: 'png',
    quality: 1,
    result,
    width: size.width,
    height: size.height,
  });
}

function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/**
 * html2canvas repeats the server-rendered CSS after rules added since, so old resets win and the
 * image loses colours and padding. A copy of the live rules, last in the page, wins them back.
 */
async function withLiveStyles<T>(capture: () => Promise<T>): Promise<T> {
  const live = document.getElementById('react-native-stylesheet');
  const rules = live instanceof HTMLStyleElement ? [...(live.sheet?.cssRules ?? [])] : [];
  const copy = document.createElement('style');
  copy.textContent = rules.map((rule) => rule.cssText).join('');
  document.body.appendChild(copy);
  try {
    return await capture();
  } finally {
    copy.remove();
  }
}

async function shareOnWeb(dataUrl: string, caption: string): Promise<void> {
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], 'traffic-bill-share.png', { type: 'image/png' });
  const payload = { files: [file], title: 'Traffic Bill', text: caption };
  if (typeof navigator !== 'undefined' && navigator.canShare?.(payload)) {
    await navigator.share(payload);
    return;
  }
  downloadDataUrl(dataUrl, 'traffic-bill-share.png');
}

export async function captureAndShare(
  viewRef: RefObject<ViewInstance | null>,
  dialogTitle: string,
  size: CaptureSize = { width: STORY_WIDTH, height: STORY_HEIGHT },
): Promise<void> {
  if (Platform.OS === 'web') {
    const dataUrl = await withLiveStyles(() => captureImage(viewRef, size, 'data-uri'));
    await shareOnWeb(dataUrl, dialogTitle);
    return;
  }

  const uri = await captureImage(viewRef, size, 'tmpfile');
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'image/png',
    dialogTitle,
    UTI: 'public.png',
  });
}
