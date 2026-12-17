/** Reading, trimming and writing the mono 16-bit WAV the server produces. */

export interface Pcm {
  sampleRate: number;
  samples: Int16Array;
}

/** 2% of full scale: quieter than this at a clip's edge is treated as silence. */
const SILENCE_LEVEL = 655;
/** Silence kept on each side, so quiet consonants survive and clips do not run together. */
const PADDING_SECONDS = 0.08;

function ascii(view: DataView, offset: number, length: number): string {
  return Array.from({ length }, (_, i) => String.fromCharCode(view.getUint8(offset + i))).join('');
}

export function decodeWav(bytes: Uint8Array): Pcm {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 12 || ascii(view, 0, 4) !== 'RIFF' || ascii(view, 8, 4) !== 'WAVE') {
    throw new Error('Not a WAV file');
  }

  let sampleRate = 0;
  for (let offset = 12; offset + 8 <= bytes.byteLength;) {
    const id = ascii(view, offset, 4);
    const size = view.getUint32(offset + 4, true);
    const body = offset + 8;
    if (id === 'fmt ') {
      const channels = view.getUint16(body + 2, true);
      const bits = view.getUint16(body + 14, true);
      if (channels !== 1 || bits !== 16) throw new Error('Only mono 16-bit WAV is supported');
      sampleRate = view.getUint32(body + 4, true);
    }
    if (id === 'data') {
      if (!sampleRate) throw new Error('WAV data before its format');
      const count = Math.floor(Math.min(size, bytes.byteLength - body) / 2);
      const samples = new Int16Array(count);
      for (let i = 0; i < count; i += 1) samples[i] = view.getInt16(body + i * 2, true);
      return { sampleRate, samples };
    }
    // Chunks are word aligned.
    offset = body + size + (size % 2);
  }
  throw new Error('WAV has no data');
}

export function trimSilence({ sampleRate, samples }: Pcm): Pcm {
  const isLoud = (sample: number) => Math.abs(sample) >= SILENCE_LEVEL;
  const first = samples.findIndex(isLoud);
  if (first < 0) return { sampleRate, samples: new Int16Array() };

  let last = samples.length - 1;
  while (!isLoud(samples[last] ?? 0)) last -= 1;

  const padding = Math.round(PADDING_SECONDS * sampleRate);
  return {
    sampleRate,
    samples: samples.subarray(Math.max(first - padding, 0), last + padding + 1),
  };
}

function header(sampleRate: number, sampleCount: number): ArrayBuffer {
  const view = new DataView(new ArrayBuffer(44));
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  const dataSize = sampleCount * 2;
  text(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, dataSize, true);
  return view.buffer;
}

export function encodeWav({ sampleRate, samples }: Pcm): Blob {
  // The copy gives the Blob a plain ArrayBuffer holding only these samples.
  return new Blob([header(sampleRate, samples.length), new Int16Array(samples)], {
    type: 'audio/wav',
  });
}
