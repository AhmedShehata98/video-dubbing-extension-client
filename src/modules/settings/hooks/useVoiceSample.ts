import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchVoiceSample } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { wavBlob } from '@/shared/lib/audio';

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

export function useVoiceSample(model: string) {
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

  const startSample = async (voice: string) => {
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
    setSampleError(null);
    const current = sample.current;
    if (current?.voice !== voice || !current.audio) {
      void startSample(voice);
    } else if (current.audio.paused) {
      current.audio.play().catch((error: unknown) => fail(current, error));
    } else {
      current.audio.pause();
    }
  };

  return { toggleSample, sample: sampleState, sampleError };
}
