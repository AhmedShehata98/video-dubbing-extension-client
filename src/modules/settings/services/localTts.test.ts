import { describe, expect, it } from 'vitest';
import { normalizeLocalTts, validateLocalTts } from './localTts';

const valid = { baseUrl: 'http://localhost:8880', voice: 'af_bella', model: '' };

describe('validateLocalTts', () => {
  it.each(['http://localhost:8880', 'http://127.0.0.1:5000/v1', 'https://[::1]:8443'])(
    'accepts %s',
    (baseUrl) => {
      expect(validateLocalTts({ ...valid, baseUrl })).toEqual({});
    },
  );

  it.each(['localhost:8880', 'ftp://localhost', 'http://192.168.1.5:8880', 'http://example.com'])(
    'rejects %s',
    (baseUrl) => {
      expect(validateLocalTts({ ...valid, baseUrl }).baseUrl).toBeDefined();
    },
  );

  it('needs a voice', () => {
    expect(validateLocalTts({ ...valid, voice: '  ' }).voice).toBeDefined();
  });
});

describe('normalizeLocalTts', () => {
  it('trims, drops trailing slashes and fills the model', () => {
    expect(
      normalizeLocalTts({ baseUrl: ' http://localhost:8880/ ', voice: ' v ', model: ' ' }),
    ).toEqual({ baseUrl: 'http://localhost:8880', voice: 'v', model: 'tts-1' });
  });
});
