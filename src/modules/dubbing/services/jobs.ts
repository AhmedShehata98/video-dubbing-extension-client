import { browser } from 'wxt/browser';
import { getSettings, pickVoice } from '@/modules/settings';
import { fetchTtsModels, runPipeline } from '@/shared/api/client';
import { toErrorInfo } from '@/shared/api/errors';
import type { PipelineRequest } from '@/shared/api/types';
import { SOURCE_LANGUAGE } from '@/shared/lib/languages';
import { isSameVideo, parseVideoUrl } from '@/shared/lib/platform';
import { sendToTab } from '@/shared/messaging/send';
import type { BackgroundMessage, JobInput } from '@/shared/messaging/types';
import { jobItem, listJobTabs } from '@/shared/storage/jobs';
import { watchSteps } from './progress';
import { readUdemyToken } from './udemy';

const KEEP_ALIVE_MS = 20_000;
const running = new Map<number, AbortController>();
let keepAlive: ReturnType<typeof setInterval> | undefined;

/** An extension API call resets the service worker's idle timer while we wait. */
function updateKeepAlive() {
  if (running.size && !keepAlive) {
    keepAlive = setInterval(() => void browser.runtime.getPlatformInfo(), KEEP_ALIVE_MS);
  } else if (!running.size && keepAlive) {
    clearInterval(keepAlive);
    keepAlive = undefined;
  }
}

async function resolveVoice(
  model: string,
  preferred: string | undefined,
  signal: AbortSignal,
): Promise<string> {
  const models = await fetchTtsModels(signal);
  const voices = models.find((item) => item.name === model)?.voices.map((voice) => voice.name);
  return pickVoice(preferred, voices ?? []);
}

async function buildRequest(input: JobInput, signal: AbortSignal): Promise<PipelineRequest> {
  const base = {
    url: input.url,
    source_lang: SOURCE_LANGUAGE,
    target_lang: input.targetLanguage,
    refresh: input.refresh,
  };
  if (input.mode === 'captions') return { ...base, until: 'translate' };
  const { ttsSource, builtinModel, builtinVoices, localTts } = await getSettings();
  if (ttsSource === 'local') {
    return {
      ...base,
      until: 'dub',
      voice: localTts.voice,
      tts_provider: { base_url: localTts.baseUrl, model: localTts.model },
    };
  }
  const voice = await resolveVoice(builtinModel, builtinVoices[builtinModel], signal);
  return { ...base, until: 'dub', model: builtinModel, voice };
}

async function udemyTokenFor(url: string): Promise<string | undefined> {
  if (parseVideoUrl(url)?.platform !== 'udemy') return undefined;
  const { isUdemyNoticeAcknowledged } = await getSettings();
  // Without consent the server answers 401, which the popup explains.
  return isUdemyNoticeAcknowledged ? readUdemyToken(url) : undefined;
}

export async function cancelJob(tabId: number): Promise<void> {
  running.get(tabId)?.abort();
  running.delete(tabId);
  updateKeepAlive();
  await jobItem(tabId).removeValue();
  // The tab may be gone or have no content script, so there is nothing to unload.
  await sendToTab(tabId, { type: 'overlay/unload' }).catch(() => undefined);
}

async function startJob(tabId: number, input: JobInput): Promise<void> {
  running.get(tabId)?.abort();
  const controller = new AbortController();
  running.set(tabId, controller);
  updateKeepAlive();
  const job = jobItem(tabId);
  const isStale = () => running.get(tabId) !== controller;

  try {
    await job.setValue({ status: 'processing', input });
    await sendToTab(tabId, { type: 'overlay/loading', input }).catch(() => {
      throw new Error('Reload the video page, then try again.');
    });

    const jobId = crypto.randomUUID();
    const request = { ...(await buildRequest(input, controller.signal)), job_id: jobId };
    const udemyToken = await udemyTokenFor(input.url);

    const answered = new AbortController();
    void watchSteps(jobId, answered.signal, async (currentStep) => {
      // A cancelled or replaced job must not be written back.
      if (isStale()) return;
      await job.setValue({ status: 'processing', input, currentStep });
    });
    const result = await runPipeline(request, {
      signal: controller.signal,
      udemyToken,
    }).finally(() => answered.abort());
    if (isStale()) return;

    await sendToTab(tabId, { type: 'overlay/load', input, result });
    await job.setValue({
      status: 'success',
      // A later retry must not discard the results again.
      input: { ...input, refresh: false },
      voice: result.tts?.voice ?? null,
      steps: result.steps,
      duration: result.transcript.video.duration,
      acknowledged: false,
    });
  } catch (error) {
    if (isStale()) return;
    const info = toErrorInfo(error);
    // A retry resumes at the failed step, so the saved steps must be kept.
    const retryInput = { ...input, refresh: false };
    await job.setValue({ status: 'error', input: retryInput, error: info });
    await sendToTab(tabId, { type: 'overlay/error', input, error: info }).catch(() => undefined);
  } finally {
    if (!isStale()) running.delete(tabId);
    updateKeepAlive();
  }
}

async function handleMessage(message: BackgroundMessage, senderTabId: number | undefined) {
  switch (message.type) {
    case 'job/start':
      // Not awaited: the popup follows progress through storage.
      void startJob(message.tabId, message.input);
      return;
    case 'job/cancel':
      return cancelJob(message.tabId);
    case 'job/acknowledge': {
      const job = jobItem(message.tabId);
      const value = await job.getValue();
      if (value?.status === 'success') await job.setValue({ ...value, acknowledged: true });
      return;
    }
    case 'job/retry': {
      if (senderTabId === undefined) return;
      const value = await jobItem(senderTabId).getValue();
      if (value?.status === 'error') void startJob(senderTabId, value.input);
    }
  }
}

/** A restarted service worker has lost its requests; say so instead of spinning. */
async function failInterruptedJobs() {
  for (const tabId of await listJobTabs()) {
    const job = jobItem(tabId);
    const value = await job.getValue();
    if (value?.status !== 'processing' || running.has(tabId)) continue;
    await job.setValue({
      status: 'error',
      input: value.input,
      error: {
        code: 'interrupted',
        message: 'The request was interrupted. Retry to continue from the saved steps.',
        status: null,
        completedSteps: [],
      },
    });
  }
}

export function startJobRunner(): void {
  browser.runtime.onMessage.addListener((message: BackgroundMessage, sender, sendResponse) => {
    void handleMessage(message, sender.tab?.id).then(() => sendResponse(true));
    return true;
  });

  browser.tabs.onRemoved.addListener((tabId) => void cancelJob(tabId));
  browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (!changeInfo.url) return;
    void jobItem(tabId)
      .getValue()
      .then((job) => {
        if (job && !isSameVideo(job.input.url, changeInfo.url)) return cancelJob(tabId);
      });
  });

  void failInterruptedJobs();
}
