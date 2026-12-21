import { useEffect, useState } from 'react';
import { fetchTranscriptLanguages } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { chooseSource, type SourceChoice } from '../services/sourceLanguage';
import { readUdemyToken } from '../services/udemy';

export type TranscriptCheck =
  SourceChoice | { status: 'checking' | 'skipped' } | { status: 'error'; message: string };

async function check(
  platform: 'youtube' | 'udemy',
  url: string,
  signal: AbortSignal,
): Promise<TranscriptCheck> {
  const udemyToken = platform === 'udemy' ? await readUdemyToken(url) : undefined;
  // Signed out: starting the job explains what is needed.
  if (platform === 'udemy' && !udemyToken) return { status: 'skipped' };
  return chooseSource(await fetchTranscriptLanguages(platform, url, { signal, udemyToken }));
}

/** `platform` is null while the captions must not be listed: Udemy needs the token consent. */
export function useTranscriptCheck(
  url: string,
  platform: 'youtube' | 'udemy' | null,
): TranscriptCheck {
  const [result, setResult] = useState<TranscriptCheck | null>(null);

  useEffect(() => {
    if (!platform) return;
    const controller = new AbortController();
    check(platform, url, controller.signal)
      .then(setResult)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const info = toErrorInfo(error);
        // For YouTube, 404 is the server saying this video has no transcript at all.
        setResult(
          platform === 'youtube' && info.status === 404
            ? { status: 'missing' }
            : { status: 'error', message: info.message },
        );
      });
    return () => controller.abort();
  }, [url, platform]);

  if (!platform) return { status: 'skipped' };
  return result ?? { status: 'checking' };
}
