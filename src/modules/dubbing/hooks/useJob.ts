import { useEffect, useState } from 'react';
import type { Job } from '@/shared/messaging/types';
import { jobItem } from '@/shared/storage/jobs';

/** `undefined` while loading, `null` when the tab has no job. */
export function useJob(tabId: number): Job | null | undefined {
  const [job, setJob] = useState<Job | null | undefined>(undefined);

  useEffect(() => {
    let isActive = true;
    const item = jobItem(tabId);
    const unwatch = item.watch(setJob);
    void item.getValue().then((value) => {
      if (isActive) setJob(value);
    });
    return () => {
      isActive = false;
      unwatch();
    };
  }, [tabId]);

  return job;
}
