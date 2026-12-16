import { browser } from 'wxt/browser';
import { storage } from 'wxt/utils/storage';
import type { Job } from '@/shared/messaging/types';

const PREFIX = 'job:';

export function jobItem(tabId: number) {
  return storage.defineItem<Job | null>(`session:${PREFIX}${tabId}`, { fallback: null });
}

export async function listJobTabs(): Promise<number[]> {
  const all = await browser.storage.session.get(null);
  return Object.keys(all)
    .filter((key) => key.startsWith(PREFIX))
    .map((key) => Number(key.slice(PREFIX.length)));
}
