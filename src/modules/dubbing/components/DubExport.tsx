import { useEffect, useState } from 'react';
import { toErrorInfo } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { loadDubTrack } from '../services/preview';

type State =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; url: string };

function toFileName(title: string): string {
  return `${title.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'dubbing'}.wav`;
}

/** Preview and download of the voice-over track. Not part of the Stitch design. */
export function DubExport({ tabId, title }: { tabId: number; title: string }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;
    let url: string | undefined;
    loadDubTrack(tabId)
      .then((blob) => {
        if (!isActive) return;
        url = URL.createObjectURL(blob);
        setState({ status: 'ready', url });
      })
      .catch((error: unknown) => {
        if (isActive) setState({ status: 'error', message: toErrorInfo(error).message });
      });
    return () => {
      isActive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [tabId, attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  };

  if (state.status === 'loading') {
    return (
      <p role="status" className="text-body-sm">
        Preparing the audio preview…
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex w-full flex-col gap-2">
        <p className="text-body-sm text-error">{state.message}</p>
        <Button variant="secondary" onClick={retry}>
          Retry preview
        </Button>
      </div>
    );
  }
  return (
    <div className="flex w-full flex-col gap-2">
      <audio controls src={state.url} className="w-full" aria-label="Dubbed audio preview" />
      <a
        href={state.url}
        download={toFileName(title)}
        className="inline-flex min-h-11 items-center justify-center border border-outline-variant bg-surface-mid text-label-lg hover:border-highlight"
      >
        Download dubbed audio (WAV)
      </a>
    </div>
  );
}
