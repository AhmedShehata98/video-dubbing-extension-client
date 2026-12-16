/** Mirrors SupportedLanguages in server/app/modules/translations/models.py. */
export const LANGUAGES = {
  ar: { name: 'Arabic', native: 'العربية', flag: '🇸🇦', isRtl: true },
  en: { name: 'English', native: 'English', flag: '🇬🇧', isRtl: false },
  es: { name: 'Spanish', native: 'Español', flag: '🇪🇸', isRtl: false },
  fr: { name: 'French', native: 'Français', flag: '🇫🇷', isRtl: false },
  de: { name: 'German', native: 'Deutsch', flag: '🇩🇪', isRtl: false },
  it: { name: 'Italian', native: 'Italiano', flag: '🇮🇹', isRtl: false },
  pt: { name: 'Portuguese', native: 'Português', flag: '🇧🇷', isRtl: false },
  ru: { name: 'Russian', native: 'Русский', flag: '🇷🇺', isRtl: false },
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

/** The server's default; it cannot detect the source language for every platform. */
export const SOURCE_LANGUAGE: LanguageCode = 'en';

/** The only TTS model is Arabic, and /tts/models does not report a language. */
export const DUBBING_LANGUAGES: readonly LanguageCode[] = ['ar'];

export const TARGET_LANGUAGES: readonly LanguageCode[] = [
  'ar',
  'es',
  'fr',
  'de',
  'it',
  'pt',
  'ru',
];

export function isLanguageCode(value: string): value is LanguageCode {
  return value in LANGUAGES;
}
