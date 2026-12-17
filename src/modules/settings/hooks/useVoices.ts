import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTtsModels, fetchVoiceSample } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { wavBlob } from '@/shared/lib/audio';

type VoicesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; model: string; voices: string[] };

interface SampleState {
  voice: string;
  status: 'loading' | 'playing' | 'paused';
}

interface Sample {
  voice: string;
  controller: AbortController;
  audio?: HTMLAudioElement;
  url?: string;
}

export function useVoices() {
  const [state, setState] = useState<VoicesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [sampleState, setSampleState] = useState<SampleState | null>(null);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const sample = useRef<Sample | null>(null);

  const stopSample = useCallback(() => {
    const current = sample.current;
    sample.current = null;
    current?.controller.abort();
    current?.audio?.pause();
    if (current?.url) URL.revokeObjectURL(current.url);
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

  /** Ignores events from a sample that has since been replaced. */
  const report = (current: Sample, status: SampleState['status']) => {
    if (sample.current === current) setSampleState({ voice: current.voice, status });
  };

  const finish = (current: Sample) => {
    if (sample.current !== current) return;
    stopSample();
    setSampleState(null);
  };

  const fail = (current: Sample, error: unknown) => {
    // Pausing right after play() also rejects, which is not a failure.
    if (error instanceof DOMException && error.name === 'AbortError') return;
    if (sample.current !== current) return;
    finish(current);
    setSampleError(toErrorInfo(error).message);
  };

  const startSample = async (model: string, voice: string) => {
    stopSample();
    const current: Sample = { voice, controller: new AbortController() };
    sample.current = current;
    report(current, 'loading');
    try {
      const base64 = await fetchVoiceSample(voice, { model }, current.controller.signal);
      if (sample.current !== current) return;
      current.url = URL.createObjectURL(wavBlob(base64));
      const audio = new Audio(current.url);
      audio.onplay = () => report(current, 'playing');
      audio.onpause = () => report(current, 'paused');
      audio.onended = () => finish(current);
      current.audio = audio;
      await audio.play();
    } catch (error) {
      fail(current, error);
    }
  };

  /** Plays a voice's sample, or pauses and resumes the one already chosen. */
  const toggleSample = (voice: string) => {
    if (state.status !== 'ready') return;
    setSampleError(null);
    const current = sample.current;
    if (current?.voice !== voice || !current.audio) {
      void startSample(state.model, voice);
    } else if (current.audio.paused) {
      current.audio.play().catch((error: unknown) => fail(current, error));
    } else {
      current.audio.pause();
    }
  };

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  };

  return { state, retry, toggleSample, sample: sampleState, sampleError };
}
