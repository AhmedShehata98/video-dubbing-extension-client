import { storage } from 'wxt/utils/storage';
import type { LanguageCode } from '@/shared/lib/languages';
import type { Mode } from '@/shared/messaging/types';

export type CaptionPosition = 'top' | 'bottom' | 'draggable';

/** Built-in runs a model inside the API server; local calls a TTS server on this machine. */
export type TtsSource = 'builtin' | 'local';

export interface LocalTts {
  baseUrl: string;
  voice: string;
  model: string;
}

export interface Settings {
  mode: Mode;
  targetLanguage: LanguageCode;
  ttsSource: TtsSource;
  /** null means the model's first voice. */
  voice: string | null;
  localTts: LocalTts;
  dubVolume: number;
  originalVolume: number;
  isOriginalLowered: boolean;
  fontSize: number;
  position: CaptionPosition;
  backgroundOpacity: number;
  isOriginalLineShown: boolean;
  maxLines: number;
  isOnboarded: boolean;
  isUdemyNoticeAcknowledged: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: 'both',
  targetLanguage: 'ar',
  ttsSource: 'builtin',
  voice: null,
  localTts: { baseUrl: 'http://localhost:8880', voice: '', model: 'tts-1' },
  dubVolume: 100,
  originalVolume: 15,
  isOriginalLowered: true,
  fontSize: 18,
  position: 'bottom',
  backgroundOpacity: 75,
  isOriginalLineShown: true,
  maxLines: 2,
  isOnboarded: false,
  isUdemyNoticeAcknowledged: false,
};

const item = storage.defineItem<Partial<Settings>>('local:settings', { fallback: {} });

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await item.getValue()) };
}

let pending: Promise<unknown> = Promise.resolve();

/** Writes are queued so two quick changes do not overwrite each other. */
export function updateSettings(patch: Partial<Settings>): Promise<unknown> {
  pending = pending.then(async () => item.setValue({ ...(await item.getValue()), ...patch }));
  return pending;
}

export function watchSettings(onChange: (settings: Settings) => void): () => void {
  return item.watch((value) => onChange({ ...DEFAULT_SETTINGS, ...value }));
}
