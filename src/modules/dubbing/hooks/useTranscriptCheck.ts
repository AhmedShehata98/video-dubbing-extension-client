import { useEffect, useState } from 'react';
import { fetchYouTubeLanguages } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { SOURCE_LANGUAGE } from '@/shared/lib/languages';

export type TranscriptCheck =
  | { status: 'checking' | 'ready' | 'missing' | 'skipped' }
  | { status: 'error'; message: string };

/** YouTube only: the server cannot list Udemy captions without the token. */
export function useTranscriptCheck(url: string, isYouTube: boolean): TranscriptCheck {
  const [check, setCheck] = useState<TranscriptCheck>({
    status: isYouTube ? 'checking' : 'skipped',
  });

  useEffect(() => {
    if (!isYouTube) return;
    const controller = new AbortController();
    fetchYouTubeLanguages(url, controller.signal)
      .then((languages) => {
        const hasSource = languages.some((language) => language.code === SOURCE_LANGUAGE);
        setCheck({ status: hasSource ? 'ready' : 'missing' });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const info = toErrorInfo(error);
        // 404 is the server saying this video has no transcript at all.
        setCheck(
          info.status === 404 ? { status: 'missing' } : { status: 'error', message: info.message },
        );
      });
    return () => controller.abort();
  }, [url, isYouTube]);

  return check;
}
