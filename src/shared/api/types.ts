import type { LanguageCode } from '@/shared/lib/languages';

export interface TimedText {
  text: string;
  start: number;
  duration: number;
}

/** A TTS server on this machine that speaks the OpenAI speech API. */
export interface TtsProvider {
  base_url: string;
  model: string;
}

export interface PipelineRequest {
  url: string;
  source_lang: LanguageCode;
  target_lang: LanguageCode;
  until: 'translate' | 'dub';
  voice?: string;
  /** Built-in model to dub with; the server's default if omitted. */
  model?: string;
  tts_provider?: TtsProvider;
  refresh?: boolean;
  /** Lets the client ask which step this run is on. */
  job_id?: string;
}

export type PipelineStep = 'transcript' | 'translation' | 'tts';

export interface StepStatus {
  step: PipelineStep;
  status: 'cached' | 'done' | 'skipped';
}

export interface AudioSegment {
  id: number;
  start: number;
  end: number;
  duration: number;
  audio_base64: string;
}

export interface TtsResult {
  model: string;
  voice: string;
  sample_rate: number;
  format: string;
  segments: AudioSegment[];
}

export interface PipelineResult {
  video_id: string;
  platform: string;
  steps: StepStatus[];
  transcript: {
    video: { title: string | null; duration: number | null };
    segments: TimedText[];
  };
  translation: { segments: TimedText[] } | null;
  tts: TtsResult | null;
}

export type TtsModelStatus =
  'unavailable' | 'not_downloaded' | 'downloading' | 'ready' | 'loaded' | 'error';

export interface TtsModel {
  name: string;
  label: string;
  status: TtsModelStatus;
  /** 0 to 1 while downloading. */
  progress: number | null;
  size_bytes: number | null;
  license: string | null;
  note: string | null;
  error: string | null;
  unavailable_reason: string | null;
  loaded: boolean;
  sample_rate: number | null;
  voices: { id: number; name: string }[];
}

export interface TranscriptLanguage {
  name: string;
  code: string;
  is_generated: boolean;
}

export interface ApiErrorInfo {
  code: string;
  message: string;
  status: number | null;
  failedStep?: PipelineStep;
  completedSteps: PipelineStep[];
}
