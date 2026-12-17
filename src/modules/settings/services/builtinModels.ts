/** The server's built-in TTS models, and what to choose among them. */

export const TINY_MODEL = 'tiny-voca-arabic-v2.1';
export const HABIBI_MODEL = 'habibi-tts';

/** Shown on first use, which must work before the server has been reached. */
export const BUILTIN_MODELS = [
  {
    name: TINY_MODEL,
    label: 'Tiny Voca',
    summary: '21 MB. Small and fast, runs on any computer.',
  },
  {
    name: HABIBI_MODEL,
    label: 'Habibi-TTS',
    summary:
      '1.4 GB. Higher quality, slower, needs an NVIDIA GPU. Non-commercial licence (CC-BY-NC-SA-4.0).',
  },
] as const;

/** The model to dub with after first use: tiny whenever it was chosen. */
export function initialModel(chosen: readonly string[]): string {
  return chosen.includes(TINY_MODEL) ? TINY_MODEL : (chosen[0] ?? TINY_MODEL);
}

/** The preferred voice if the model has it, else its first. `'0'` is the server's first voice id. */
export function pickVoice(preferred: string | undefined, voices: readonly string[]): string {
  if (preferred && (!voices.length || voices.includes(preferred))) return preferred;
  return voices[0] ?? '0';
}
