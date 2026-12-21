import type { ApiErrorInfo, PipelineResult, PipelineStep, StepStatus } from '@/shared/api/types';
import type { LanguageCode } from '@/shared/lib/languages';

export type Mode = 'captions' | 'dubbing' | 'both';

export interface JobInput {
  url: string;
  title: string;
  mode: Mode;
  /** Caption code of the video, such as 'en' or 'es-419'. */
  sourceLanguage: string;
  targetLanguage: LanguageCode;
  refresh?: boolean;
}

export type Job =
  | { status: 'processing'; input: JobInput; currentStep?: PipelineStep }
  | {
      status: 'success';
      input: JobInput;
      voice: string | null;
      steps: StepStatus[];
      duration: number | null;
      /** Whether the user has left the "ready" screen. */
      acknowledged: boolean;
    }
  | { status: 'error'; input: JobInput; error: ApiErrorInfo };

export type BackgroundMessage =
  | { type: 'job/start'; tabId: number; input: JobInput }
  | { type: 'job/cancel'; tabId: number }
  | { type: 'job/acknowledge'; tabId: number }
  /** Sent by the overlay, so the tab comes from the sender. */
  | { type: 'job/retry' };

export type PlayerCommand = 'start' | 'pause' | 'resume' | 'resync';

export interface PlaybackStatus {
  isLoaded: boolean;
  state: 'playing' | 'paused' | 'blocked';
  videoTime: number;
  dubTime: number | null;
  /** Seconds the voice-over trails or leads the video. */
  drift: number;
}

export interface PageInfo {
  duration: number | null;
  title: string;
}

export type TabMessage =
  | { type: 'overlay/loading'; input: JobInput }
  | { type: 'overlay/load'; input: JobInput; result: PipelineResult }
  | { type: 'overlay/error'; input: JobInput; error: ApiErrorInfo }
  | { type: 'overlay/unload' }
  | { type: 'overlay/command'; command: PlayerCommand }
  | { type: 'overlay/get-status' }
  | { type: 'overlay/get-result' }
  | { type: 'overlay/get-page' };

export interface TabResponses {
  'overlay/loading': true;
  'overlay/load': true;
  'overlay/error': true;
  'overlay/unload': true;
  'overlay/command': true;
  'overlay/get-status': PlaybackStatus;
  'overlay/get-result': PipelineResult | null;
  'overlay/get-page': PageInfo;
}
