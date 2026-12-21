/** The only module that talks to the server. */
import { ApiError, parseErrorBody } from './errors';
import type {
  PipelineRequest,
  PipelineResult,
  PipelineStep,
  TranscriptLanguage,
  TtsModel,
  TtsProvider,
} from './types';

const SAMPLE_TEXT = 'مَرْحَبًا. هٰذَا مِثَالٌ لِلصَّوْتِ.';

function baseUrl(): string {
  return String(import.meta.env.WXT_API_BASE_URL).replace(/\/+$/, '');
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl()}${path}`, init);
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ApiError({
      code: 'network_error',
      message: `Could not reach the server at ${baseUrl()}. Check that it is running.`,
      status: null,
      completedSteps: [],
    });
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw new ApiError(parseErrorBody(response.status, body));
  }
  // The shapes are defined by the server's Pydantic response models.
  return (await response.json()) as T;
}

function postJson(body: unknown, signal: AbortSignal, headers?: Record<string, string>) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal,
  };
}

export async function runPipeline(
  body: PipelineRequest,
  options: { signal: AbortSignal; udemyToken?: string },
): Promise<PipelineResult> {
  const headers = options.udemyToken ? { 'X-Udemy-Access-Token': options.udemyToken } : undefined;
  const response = await request<{ data: PipelineResult }>(
    '/pipeline',
    postJson(body, options.signal, headers),
  );
  return response.data;
}

/** `null` until the server starts computing a step. */
export async function fetchPipelineStep(
  jobId: string,
  signal: AbortSignal,
): Promise<PipelineStep | null> {
  const response = await request<{ step: PipelineStep | null }>(
    `/pipeline/progress/${encodeURIComponent(jobId)}`,
    { signal },
  );
  return response.step;
}

export function fetchTtsModels(signal: AbortSignal): Promise<TtsModel[]> {
  return request<TtsModel[]>('/tts/models', { signal });
}

/** Starts a download on the server; `fetchTtsModels` reports its progress. */
export async function downloadTtsModel(name: string): Promise<void> {
  await request<TtsModel>(`/tts/models/${encodeURIComponent(name)}/download`, { method: 'POST' });
}

/** Pass `provider` to synthesize with a local TTS server instead of `model`. */
export async function fetchVoiceSample(
  voice: string,
  source: { model: string } | { provider: TtsProvider },
  signal: AbortSignal,
): Promise<string> {
  const body = { ...source, voice, segments: [{ text: SAMPLE_TEXT, start: 0, end: 4 }] };
  const response = await request<{ data: { segments: { audio_base64: string }[] } }>(
    '/tts',
    postJson(body, signal),
  );
  const [segment] = response.data.segments;
  if (!segment) throw new Error('The server returned no audio.');
  return segment.audio_base64;
}

/** Udemy lists the captions of a lecture only with the user's token. */
export function fetchTranscriptLanguages(
  platform: 'youtube' | 'udemy',
  url: string,
  options: { signal: AbortSignal; udemyToken?: string },
): Promise<TranscriptLanguage[]> {
  const headers = options.udemyToken ? { 'X-Udemy-Access-Token': options.udemyToken } : undefined;
  return request<TranscriptLanguage[]>(
    `/transcript/${platform}/languages?url=${encodeURIComponent(url)}`,
    { signal: options.signal, headers },
  );
}
