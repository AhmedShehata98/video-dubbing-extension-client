import { storage } from 'wxt/utils/storage';
import type { LanguageCode } from '@/shared/lib/languages';
import type { Mode } from '@/shared/messaging/types';
import { withDefaults, type StoredSettings } from './defaults';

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
  builtinModel: string;
  /** Chosen voice per built-in model; a missing one means the model's first. */
  builtinVoices: Record<string, string>;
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

const item = storage.defineItem<StoredSettings>('local:settings', { fallback: {} });

export async function getSettings(): Promise<Settings> {
  return withDefaults(await item.getValue());
}

let pending: Promise<unknown> = Promise.resolve();

/** Writes are queued so two quick changes do not overwrite each other. */
export function updateSettings(patch: Partial<Settings>): Promise<unknown> {
  pending = pending.then(async () => item.setValue({ ...(await item.getValue()), ...patch }));
  return pending;
}

export function watchSettings(onChange: (settings: Settings) => void): () => void {
  return item.watch((value) => onChange(withDefaults(value)));
}
