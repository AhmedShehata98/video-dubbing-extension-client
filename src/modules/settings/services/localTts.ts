import type { LocalTts } from './store';

/** The server refuses other hosts, since it has no authentication. */
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export type LocalTtsErrors = Partial<Record<keyof LocalTts, string>>;

function urlError(value: string): string | undefined {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return 'Enter a full URL, such as http://localhost:8880.';
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return 'Use http or https.';
  if (!LOOPBACK_HOSTS.has(url.hostname)) return 'The server must run on this computer (localhost).';
  return undefined;
}

export function validateLocalTts(value: LocalTts): LocalTtsErrors {
  const errors: LocalTtsErrors = {};
  const baseUrlError = urlError(value.baseUrl.trim());
  if (baseUrlError) errors.baseUrl = baseUrlError;
  if (!value.voice.trim()) errors.voice = 'Enter the voice ID your server uses.';
  return errors;
}

/** Trims fields and fills the default model name. */
export function normalizeLocalTts(value: LocalTts): LocalTts {
  return {
    baseUrl: value.baseUrl.trim().replace(/\/+$/, ''),
    voice: value.voice.trim(),
    model: value.model.trim() || 'tts-1',
  };
}
