import { browser } from 'wxt/browser';
import type { BackgroundMessage, TabMessage, TabResponses } from './types';

export async function sendToBackground(message: BackgroundMessage): Promise<void> {
  await browser.runtime.sendMessage(message);
}

/** Rejects when the tab has no content script (for example, opened before install). */
export async function sendToTab<M extends TabMessage>(
  tabId: number,
  message: M,
): Promise<TabResponses[M['type']]> {
  const response: TabResponses[M['type']] | undefined = await browser.tabs.sendMessage(
    tabId,
    message,
  );
  if (response === undefined) throw new Error('The page did not answer');
  return response;
}
