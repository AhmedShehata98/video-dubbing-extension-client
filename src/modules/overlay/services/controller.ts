import { getSettings, watchSettings, type Settings } from '@/modules/settings';
import type { ApiErrorInfo, PipelineResult } from '@/shared/api/types';
import type {
  JobInput,
  PlaybackStatus,
  PlayerCommand,
  TabMessage,
  TabResponses,
} from '@/shared/messaging/types';
import { isSameVideo } from '@/shared/lib/platform';
import { createDucker } from './ducker';
import { DubPlayer } from './dubPlayer';
import { findVideo, isShowingAd } from './page';
import { captionAt } from './timeline';

const TICK_MS = 100;

export interface OverlayState {
  phase: 'idle' | 'loading' | 'ready' | 'error';
  input: JobInput | null;
  error: ApiErrorInfo | null;
  settings: Settings | null;
  caption: { text: string; original: string | null } | null;
  isDubbingOn: boolean;
  isPaused: boolean;
  isBlocked: boolean;
  drift: number;
}

const IDLE: OverlayState = {
  phase: 'idle',
  input: null,
  error: null,
  settings: null,
  caption: null,
  isDubbingOn: true,
  isPaused: false,
  isBlocked: false,
  drift: 0,
};

export function createController(onActivate: () => void) {
  let state = IDLE;
  let result: PipelineResult | null = null;
  let player: DubPlayer | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  let dubTime: number | null = null;
  let unwatch: (() => void) | undefined;
  const ducker = createDucker();
  const listeners = new Set<() => void>();

  const set = (patch: Partial<OverlayState>) => {
    const keys = Object.keys(patch) as (keyof OverlayState)[];
    if (keys.every((key) => Object.is(state[key], patch[key]))) return;
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  const tick = () => {
    const video = findVideo();
    const { settings, isPaused, isDubbingOn } = state;
    if (!video || !result || !settings) return;
    const isActive = !isPaused && !isShowingAd(video);
    const isDubbing = isActive && isDubbingOn && player !== null;

    player?.setVolume(settings.dubVolume);
    const frame = player?.sync(video, isDubbing);
    dubTime = frame?.dubTime ?? null;
    if (isDubbing && settings.isOriginalLowered) ducker.duck(video, settings.originalVolume);
    else ducker.restore();

    const segments = result.translation?.segments ?? [];
    const index = isActive ? captionAt(segments, video.currentTime) : -1;
    const text = segments[index]?.text;
    if (text !== state.caption?.text) {
      // The translation keeps the transcript's segment order.
      const original = result.transcript.segments[index]?.text ?? null;
      set({ caption: text === undefined ? null : { text, original } });
    }
    set({
      drift: Math.round((frame?.drift ?? 0) * 10) / 10,
      isBlocked: player?.isBlocked ?? false,
    });
  };

  const reset = () => {
    clearInterval(timer);
    player?.dispose();
    ducker.restore();
    unwatch?.();
    // The next load has to subscribe again.
    unwatch = undefined;
    player = null;
    result = null;
    dubTime = null;
    set({ ...IDLE, settings: state.settings });
  };

  const show = async (patch: Partial<OverlayState> & { input: JobInput }) => {
    // The page may have moved to another video while the request ran.
    if (!isSameVideo(location.href, patch.input.url)) return false;
    onActivate();
    unwatch ??= watchSettings((settings) => set({ settings }));
    set({ ...patch, settings: await getSettings() });
    return true;
  };

  const command = (value: PlayerCommand) => {
    if (value === 'pause') set({ isPaused: true });
    if (value === 'resume') set({ isPaused: false });
    if (value === 'resync') player?.resync();
    if (value === 'start') {
      set({ isPaused: false });
      // The browser may refuse without a click on the page; the player then stays paused.
      void findVideo()
        ?.play()
        .catch(() => undefined);
    }
    tick();
  };

  const status = (): PlaybackStatus => ({
    isLoaded: state.phase === 'ready',
    state: state.isPaused ? 'paused' : state.isBlocked ? 'blocked' : 'playing',
    videoTime: findVideo()?.currentTime ?? 0,
    dubTime,
    drift: state.drift,
  });

  const load = async (input: JobInput, next: PipelineResult) => {
    reset();
    if (!(await show({ phase: 'ready', input }))) return;
    result = next;
    player = next.tts ? new DubPlayer(next.tts.segments) : null;
    timer = setInterval(tick, TICK_MS);
  };

  const handle = async (message: TabMessage): Promise<TabResponses[TabMessage['type']]> => {
    switch (message.type) {
      case 'overlay/loading':
        reset();
        await show({ phase: 'loading', input: message.input });
        return true;
      case 'overlay/load':
        await load(message.input, message.result);
        return true;
      case 'overlay/error':
        reset();
        await show({ phase: 'error', input: message.input, error: message.error });
        return true;
      case 'overlay/unload':
        reset();
        return true;
      case 'overlay/command':
        command(message.command);
        return true;
      case 'overlay/get-status':
        return status();
      case 'overlay/get-result':
        return result;
      case 'overlay/get-page': {
        const duration = findVideo()?.duration;
        return {
          title: document.title,
          duration: duration && Number.isFinite(duration) ? duration : null,
        };
      }
    }
  };

  return {
    handle,
    command,
    reset,
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setDubbingOn: (isDubbingOn: boolean) => set({ isDubbingOn }),
    /** Unloads when the page navigates to a different video. */
    handleLocationChange: (url: string) => {
      if (state.input && !isSameVideo(url, state.input.url)) reset();
    },
  };
}

export type Controller = ReturnType<typeof createController>;
