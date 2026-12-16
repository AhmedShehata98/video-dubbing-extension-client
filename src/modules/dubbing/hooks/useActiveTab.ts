import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { parseVideoUrl, type VideoRef } from '@/shared/lib/platform';
import { sendToTab } from '@/shared/messaging/send';

export interface ActiveTab {
  id: number;
  url: string;
  title: string;
  video: VideoRef | null;
  duration: number | null;
}

/** The tab the popup was opened on; null until it has been read. */
export function useActiveTab(): ActiveTab | null {
  const [tab, setTab] = useState<ActiveTab | null>(null);

  useEffect(() => {
    let isActive = true;
    const read = async () => {
      const [current] = await browser.tabs.query({ active: true, currentWindow: true });
      if (current?.id === undefined) return;
      const url = current.url ?? '';
      const video = parseVideoUrl(url);
      // Without a content script the page facts are unknown; starting a job explains why.
      const page = video
        ? await sendToTab(current.id, { type: 'overlay/get-page' }).catch(() => null)
        : null;
      const title = (page?.title || current.title || '').replace(/ [-|] (YouTube|Udemy)$/, '');
      if (isActive) setTab({ id: current.id, url, title, video, duration: page?.duration ?? null });
    };
    void read();
    return () => {
      isActive = false;
    };
  }, []);

  return tab;
}
