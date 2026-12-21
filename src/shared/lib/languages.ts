/** Mirrors SupportedLanguages in server/app/modules/translations/models.py. */
export const LANGUAGES = {
  ar: {
    name: 'Arabic',
    native: 'العربية',
    isRtl: true,
    sample: 'التعلم الآلي يبدأ بالبيانات النظيفة.',
  },
  en: {
    name: 'English',
    native: 'English',
    isRtl: false,
    sample: 'Machine learning starts with clean data.',
  },
  es: {
    name: 'Spanish',
    native: 'Español',
    isRtl: false,
    sample: 'El aprendizaje automático empieza con datos limpios.',
  },
  fr: {
    name: 'French',
    native: 'Français',
    isRtl: false,
    sample: 'L’apprentissage automatique commence par des données propres.',
  },
  de: {
    name: 'German',
    native: 'Deutsch',
    isRtl: false,
    sample: 'Maschinelles Lernen beginnt mit sauberen Daten.',
  },
  it: {
    name: 'Italian',
    native: 'Italiano',
    isRtl: false,
    sample: 'L’apprendimento automatico inizia con dati puliti.',
  },
  pt: {
    name: 'Portuguese',
    native: 'Português',
    isRtl: false,
    sample: 'O aprendizado de máquina começa com dados limpos.',
  },
  ru: {
    name: 'Russian',
    native: 'Русский',
    isRtl: false,
    sample: 'Машинное обучение начинается с чистых данных.',
  },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

/** Preferred when the video has it; also sent when the captions cannot be listed. */
export const SOURCE_LANGUAGE: LanguageCode = 'en';

/** The built-in TTS models are Arabic, and /tts/models does not report a language. */
export const DUBBING_LANGUAGES: readonly LanguageCode[] = ['ar'];

export const TARGET_LANGUAGES: readonly LanguageCode[] = ['ar', 'es', 'fr', 'de', 'it', 'pt', 'ru'];

/** 'es-419' -> 'es'. */
export function baseLanguage(code: string): string {
  return code.split('-', 1).join('').toLowerCase();
}

export function isLanguageCode(value: string): value is LanguageCode {
  return value in LANGUAGES;
}
