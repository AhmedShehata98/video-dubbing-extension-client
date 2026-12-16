import { sendToTab } from '@/shared/messaging/send';
import { buildDubTrack } from './wav';

/** The audio stays in the page, so it is fetched from there when needed. */
export async function loadDubTrack(tabId: number): Promise<Blob> {
  const result = await sendToTab(tabId, { type: 'overlay/get-result' });
  if (!result?.tts) throw new Error('The dubbed audio is no longer on the page. Translate again.');
  return buildDubTrack(result.tts.segments);
}
