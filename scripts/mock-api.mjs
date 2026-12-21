/**
 * Stand-in for server/ with the same response shapes, for exercising slow and
 * failing requests. Configure it at runtime:
 *   curl -X POST localhost:8765/__mock -d '{"delayMs":45000,"fail":"tts"}'
 * `"habibiReason":"Needs an NVIDIA GPU."` makes Habibi unavailable.
 * `"captions":["ja","de"]` changes the caption languages of every video.
 */
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_PORT ?? 8765);
let behaviour = { delayMs: 500, fail: null, habibiReason: null, captions: ['en'] };
/** Model name to the time its mock download started. */
const downloads = new Map();
const DOWNLOAD_MS = 8000;
const progress = new Map();

function wav(seconds, rate = 24000) {
  const samples = Math.round(seconds * rate);
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples * 2, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24);
  buffer.writeUInt32LE(rate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i += 1) {
    buffer.writeInt16LE(Math.round(Math.sin((i / rate) * 2 * Math.PI * 440) * 3000), 44 + i * 2);
  }
  return buffer.toString('base64');
}

const MODELS = [
  {
    name: 'tiny-voca-arabic-v2.1',
    label: 'Tiny Voca',
    size_bytes: 21_400_000,
    license: null,
    note: 'Small and fast. Runs on any computer.',
    voices: ['a000', 'am6', 'nf2'],
  },
  {
    name: 'habibi-tts',
    label: 'Habibi-TTS',
    size_bytes: 1_403_000_000,
    license: 'CC-BY-NC-SA-4.0 (non-commercial)',
    note: 'Higher quality, slower. Needs an NVIDIA GPU.',
    voices: ['MSA', 'Najdi', 'EGY'],
  },
];

function modelInfo({ voices, ...model }) {
  const reason = model.name === 'habibi-tts' ? behaviour.habibiReason : null;
  const started = downloads.get(model.name);
  const progress = started === undefined ? null : Math.min(1, (Date.now() - started) / DOWNLOAD_MS);
  let status = 'not_downloaded';
  if (progress !== null) status = progress < 1 ? 'downloading' : 'ready';
  if (reason) status = 'unavailable';
  return {
    ...model,
    status,
    progress: status === 'downloading' ? progress : null,
    error: null,
    unavailable_reason: reason,
    loaded: false,
    sample_rate: null,
    voices: voices.map((name, id) => ({ id, name })),
  };
}

const times = [0, 3, 6, 9, 12, 15];
const timed = (texts) =>
  times.map((start, i) => ({ text: texts[i % texts.length], start, duration: 3 }));

function pipeline(request) {
  const dub = request.until === 'dub';
  return {
    success: true,
    data: {
      video_id: 'mock',
      platform: 'youtube',
      steps: [
        { step: 'transcript', status: 'done' },
        { step: 'translation', status: 'done' },
        { step: 'tts', status: dub ? 'done' : 'skipped' },
      ],
      transcript: {
        video: { title: null, duration: null },
        segments: timed(['Neural networks learn patterns from data.']),
      },
      translation: { segments: timed(['تتعلم الشبكات العصبية الأنماط من البيانات.']) },
      tts: dub
        ? {
            model: request.tts_provider
              ? `local:${request.tts_provider.model}`
              : (request.model ?? 'tiny-voca-arabic-v2.1'),
            voice: request.voice,
            sample_rate: 24000,
            format: 'wav',
            segments: times.map((start, id) => ({
              id,
              start,
              end: start + 3,
              duration: 2,
              audio_base64: wav(2),
            })),
          }
        : null,
    },
  };
}

function failure(step) {
  const completed = {
    transcript: [],
    translation: ['transcript'],
    tts: ['transcript', 'translation'],
  };
  return {
    detail: {
      code: `${step}_failed`,
      message: `Mock ${step} failure`,
      failed_step: step,
      completed_steps: completed[step],
    },
  };
}

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : null;
  const { pathname } = new URL(request.url, 'http://mock');

  const send = (status, value) => {
    response.writeHead(status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*',
    });
    response.end(JSON.stringify(value));
  };

  if (request.method === 'OPTIONS') return send(204, null);
  console.log(request.method, pathname);
  if (pathname === '/__mock') {
    behaviour = { ...behaviour, ...body };
    return send(200, behaviour);
  }
  if (pathname === '/tts/models') return send(200, MODELS.map(modelInfo));
  const download = pathname.match(/^\/tts\/models\/([^/]+)\/download$/);
  if (download) {
    const model = MODELS.find((item) => item.name === download[1]);
    if (!model) return send(404, { detail: { code: 'model_not_found', message: 'Unknown model' } });
    if (!downloads.has(model.name)) downloads.set(model.name, Date.now());
    return send(202, modelInfo(model));
  }
  if (pathname === '/tts')
    return send(200, { success: true, data: { segments: [{ audio_base64: wav(1) }] } });
  if (/^\/transcript\/(youtube|udemy)\/languages$/.test(pathname)) {
    const names = new Intl.DisplayNames('en', { type: 'language' });
    const tracks = behaviour.captions.map((code) => ({
      name: names.of(code),
      code,
      is_generated: false,
    }));
    return send(200, tracks);
  }
  if (pathname.startsWith('/pipeline/progress/')) {
    return send(200, { step: progress.get(pathname.split('/').pop()) ?? null });
  }
  if (pathname === '/pipeline') {
    const isUdemy = body.url.includes('udemy.com');
    if (isUdemy && !request.headers['x-udemy-access-token']) {
      const message = 'X-Udemy-Access-Token header is required';
      return send(401, { detail: { code: 'missing_credentials', message } });
    }
    const model = MODELS.find((item) => item.name === body.model);
    if (model?.name === 'habibi-tts' && modelInfo(model).status !== 'ready') {
      const message = `${model.label} is not downloaded yet. Download it in Settings.`;
      return send(409, { detail: { code: 'model_not_ready', message } });
    }
    const steps = ['transcript', 'translation', ...(body.until === 'dub' ? ['tts'] : [])];
    for (const step of steps) {
      progress.set(body.job_id, step);
      await new Promise((resolve) => setTimeout(resolve, behaviour.delayMs / steps.length));
    }
    progress.delete(body.job_id);
    return behaviour.fail ? send(502, failure(behaviour.fail)) : send(200, pipeline(body));
  }
  return send(404, { detail: 'Not Found' });
}).listen(PORT, () => console.log(`mock api on http://localhost:${PORT}`));
