import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTtsModels, fetchVoiceSample } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { wavBlob } from '@/shared/lib/audio';

type VoicesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; model: string; voices: string[] };

interface Sample {
  controller: AbortController;
  audio?: HTMLAudioElement;
}

export function useVoices() {
  const [state, setState] = useState<VoicesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [sampling, setSampling] = useState<string | null>(null);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const sample = useRef<Sample | null>(null);

  const stopSample = useCallback(() => {
    sample.current?.controller.abort();
    sample.current?.audio?.pause();
    sample.current = null;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchTtsModels(controller.signal)
      .then(([model]) =>
        setState({
          status: 'ready',
          model: model?.name ?? '',
          voices: model?.voices.map((voice) => voice.name) ?? [],
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: toErrorInfo(error).message });
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => stopSample, [stopSample]);

  const playSample = async (voice: string) => {
    if (state.status !== 'ready') return;
    stopSample();
    const current: Sample = { controller: new AbortController() };
    sample.current = current;
    setSampling(voice);
    setSampleError(null);
    try {
      const base64 = await fetchVoiceSample(state.model, voice, current.controller.signal);
      const url = URL.createObjectURL(wavBlob(base64));
      current.audio = new Audio(url);
      current.audio.onended = () => URL.revokeObjectURL(url);
      await current.audio.play();
    } catch (error) {
      if (!current.controller.signal.aborted) setSampleError(toErrorInfo(error).message);
    } finally {
      if (sample.current === current) setSampling(null);
    }
  };

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  };

  return { state, retry, playSample, sampling, sampleError };
}
