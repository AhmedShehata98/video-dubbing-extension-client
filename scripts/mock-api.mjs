/**
 * Stand-in for server/ with the same response shapes, for exercising slow and
 * failing requests. Configure it at runtime:
 *   curl -X POST localhost:8765/__mock -d '{"delayMs":45000,"fail":"tts"}'
 */
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_PORT ?? 8765);
let behaviour = { delayMs: 500, fail: null };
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
              : 'tiny-voca-arabic-v2.1',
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
  if (pathname === '/tts/models') {
    const voices = ['a000', 'am6', 'nf2'].map((name, id) => ({ id, name }));
    return send(200, [{ name: 'tiny-voca-arabic-v2.1', loaded: true, sample_rate: 24000, voices }]);
  }
  if (pathname === '/tts')
    return send(200, { success: true, data: { segments: [{ audio_base64: wav(1) }] } });
  if (pathname === '/transcript/youtube/languages') {
    return send(200, [{ name: 'English', code: 'en', is_generated: false }]);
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
