import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchVoiceSample } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import { wavBlob } from '@/shared/lib/audio';
import type { LocalTts } from '../services/store';

type TestState =
  { status: 'idle' } | { status: 'loading' | 'playing' } | { status: 'error'; message: string };

/** Plays a short sample through the local TTS server, via the API server. */
export function useLocalTtsTest() {
  const [state, setState] = useState<TestState>({ status: 'idle' });
  const current = useRef<{ controller: AbortController; audio?: HTMLAudioElement; url?: string }>(
    null,
  );

  const stop = useCallback(() => {
    const test = current.current;
    current.current = null;
    test?.controller.abort();
    test?.audio?.pause();
    if (test?.url) URL.revokeObjectURL(test.url);
  }, []);

  useEffect(() => stop, [stop]);

  const play = async (config: LocalTts) => {
    stop();
    const test: NonNullable<typeof current.current> = { controller: new AbortController() };
    current.current = test;
    setState({ status: 'loading' });
    const isCurrent = () => current.current === test;
    try {
      const base64 = await fetchVoiceSample(
        config.voice,
        { provider: { base_url: config.baseUrl, model: config.model } },
        test.controller.signal,
      );
      if (!isCurrent()) return;
      test.url = URL.createObjectURL(wavBlob(base64));
      test.audio = new Audio(test.url);
      test.audio.onended = () => {
        if (!isCurrent()) return;
        stop();
        setState({ status: 'idle' });
      };
      await test.audio.play();
      if (isCurrent()) setState({ status: 'playing' });
    } catch (error) {
      if (!isCurrent()) return;
      stop();
      setState({ status: 'error', message: toErrorInfo(error).message });
    }
  };

  const cancel = () => {
    stop();
    setState({ status: 'idle' });
  };

  return { state, play, cancel };
}
