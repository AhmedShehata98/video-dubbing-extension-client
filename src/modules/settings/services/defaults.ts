import { TINY_MODEL } from './builtinModels';
import type { Settings } from './store';

export const DEFAULT_SETTINGS: Settings = {
  mode: 'both',
  targetLanguage: 'ar',
  ttsSource: 'builtin',
  builtinModel: TINY_MODEL,
  builtinVoices: {},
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

/** Settings saved before there was a choice of models have one `voice`, for tiny. */
export type StoredSettings = Partial<Settings> & { voice?: string | null };

export function withDefaults({ voice, ...stored }: StoredSettings): Settings {
  const settings = { ...DEFAULT_SETTINGS, ...stored };
  if (voice && !stored.builtinVoices) settings.builtinVoices = { [TINY_MODEL]: voice };
  return settings;
}
