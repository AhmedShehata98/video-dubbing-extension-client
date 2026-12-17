import { useCallback, useEffect, useState } from 'react';
import { downloadTtsModel, fetchTtsModels } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import type { TtsModel } from '@/shared/api/types';

const POLL_MS = 1500;

export type TtsModelsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; models: TtsModel[] };

/** The server's built-in models, polled while one is downloading. */
export function useTtsModels() {
  const [state, setState] = useState<TtsModelsState>({ status: 'loading' });
  const [request, setRequest] = useState(0);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const refresh = useCallback(() => setRequest((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTtsModels(controller.signal)
      .then((models) => setState({ status: 'ready', models }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: toErrorInfo(error).message });
      });
    return () => controller.abort();
  }, [request]);

  useEffect(() => {
    if (state.status !== 'ready') return;
    if (!state.models.some((model) => model.status === 'downloading')) return;
    const timer = setTimeout(refresh, POLL_MS);
    return () => clearTimeout(timer);
  }, [state, refresh]);

  const download = async (name: string) => {
    setDownloadError(null);
    try {
      await downloadTtsModel(name);
      refresh();
    } catch (error) {
      setDownloadError(toErrorInfo(error).message);
    }
  };

  const retry = () => {
    setState({ status: 'loading' });
    refresh();
  };

  return { state, retry, download, downloadError };
}
