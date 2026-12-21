import type { TranscriptLanguage } from '@/shared/api/types';
import { baseLanguage, SOURCE_LANGUAGE } from '@/shared/lib/languages';

export type SourceChoice =
  | { status: 'ready'; sourceLanguage: string }
  | { status: 'choose'; options: TranscriptLanguage[] }
  | { status: 'missing' };

/** English if the video has it, otherwise the captions the user can choose from. */
export function chooseSource(languages: TranscriptLanguage[]): SourceChoice {
  // Manual captions first: they are more accurate, and the server picks them over generated ones.
  const sorted = [...languages].sort((a, b) => Number(a.is_generated) - Number(b.is_generated));
  const english =
    sorted.find((language) => language.code === SOURCE_LANGUAGE) ??
    sorted.find((language) => baseLanguage(language.code) === SOURCE_LANGUAGE);
  if (english) return { status: 'ready', sourceLanguage: english.code };

  const options = sorted.filter(
    (language, index) => sorted.findIndex((other) => other.code === language.code) === index,
  );
  return options.length ? { status: 'choose', options } : { status: 'missing' };
}
