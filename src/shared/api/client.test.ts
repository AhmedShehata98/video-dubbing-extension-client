import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchTranscriptLanguages, runPipeline } from './client';
import { parseErrorBody } from './errors';

const request = {
  url: 'https://youtu.be/abc',
  source_lang: 'en',
  target_lang: 'ar',
  until: 'translate',
} as const;

afterEach(() => vi.unstubAllGlobals());

describe('parseErrorBody', () => {
  it('reads a pipeline step failure', () => {
    const detail = {
      code: 'tts_failed',
      message: 'boom',
      failed_step: 'tts',
      completed_steps: ['transcript', 'translation'],
    };
    expect(parseErrorBody(502, { detail })).toEqual({
      code: 'tts_failed',
      message: 'boom',
      status: 502,
      failedStep: 'tts',
      completedSteps: ['transcript', 'translation'],
    });
  });

  it('joins validation errors', () => {
    const info = parseErrorBody(422, { detail: [{ msg: 'a' }, { msg: 'b' }] });
    expect(info).toMatchObject({ code: 'invalid_request', message: 'a; b' });
  });

  it('falls back on an unknown body', () => {
    expect(parseErrorBody(500, null).code).toBe('http_500');
  });
});

describe('runPipeline', () => {
  it('posts to the configured server with the Udemy token header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { ok: 1 } }));
    vi.stubGlobal('fetch', fetchMock);

    await runPipeline(request, { signal: new AbortController().signal, udemyToken: 't' });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('http://api.test/pipeline');
    expect(init.headers['X-Udemy-Access-Token']).toBe('t');
  });

  it('reports an unreachable server', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('failed')));
    const run = runPipeline(request, { signal: new AbortController().signal });
    await expect(run).rejects.toMatchObject({ info: { code: 'network_error' } });
  });
});

describe('fetchTranscriptLanguages', () => {
  it('uses the route mounted under /transcript', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([]));
    vi.stubGlobal('fetch', fetchMock);

    const { signal } = new AbortController();
    await fetchTranscriptLanguages('youtube', 'https://youtu.be/a', { signal });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'http://api.test/transcript/youtube/languages?url=https%3A%2F%2Fyoutu.be%2Fa',
    );
  });
});
