import { useEffect, useState } from 'react';
import { sendToTab } from '@/shared/messaging/send';
import type { PlaybackStatus } from '@/shared/messaging/types';

const POLL_MS = 500;

/** Polls the overlay while the popup is open; `null` until the first answer. */
export function usePlayback(tabId: number): PlaybackStatus | 'unavailable' | null {
  const [status, setStatus] = useState<PlaybackStatus | 'unavailable' | null>(null);

  useEffect(() => {
    let isActive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      const next = await sendToTab(tabId, { type: 'overlay/get-status' }).catch(() => null);
      if (!isActive) return;
      setStatus(next?.isLoaded ? next : 'unavailable');
      timer = setTimeout(() => void poll(), POLL_MS);
    };
    void poll();
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [tabId]);

  return status;
}
