import { describe, expect, it } from 'vitest';
import { decodeWav, trimSilence } from '@/shared/lib/wav';
import { buildDubTrack } from './wav';

/** A tiny WAV built by the function under test from raw samples. */
async function clip(samples: number[], sampleRate = 10): Promise<string> {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, s, true));
  return btoa(String.fromCharCode(...bytes));
}

async function samplesOf(blob: Blob): Promise<number[]> {
  return [...decodeWav(new Uint8Array(await blob.arrayBuffer())).samples];
}

describe('buildDubTrack', () => {
  it('places clips at their start time over silence', async () => {
    const track = buildDubTrack([
      { start: 0.5, audio_base64: await clip([3000, 4000]) },
      { start: 0, audio_base64: await clip([1000, 2000]) },
    ]);
    expect(await samplesOf(track)).toEqual([1000, 2000, 0, 0, 0, 3000, 4000]);
  });

  it('delays a clip instead of overlapping the previous one', async () => {
    const track = buildDubTrack([
      { start: 0, audio_base64: await clip([1000, 2000, 3000]) },
      { start: 0.1, audio_base64: await clip([4000]) },
    ]);
    expect(await samplesOf(track)).toEqual([1000, 2000, 3000, 4000]);
  });

  it('rejects mixed sample rates and empty input', async () => {
    const first = { start: 0, audio_base64: await clip([1000]) };
    const other = { start: 1, audio_base64: await clip([1000], 20) };
    expect(() => buildDubTrack([first, other])).toThrow('sample rates');
    expect(() => buildDubTrack([])).toThrow('no audio');
  });
});

describe('trimSilence', () => {
  const trimmed = (samples: number[]) => [
    ...trimSilence({ sampleRate: 100, samples: Int16Array.from(samples) }).samples,
  ];

  it('removes quiet edges but keeps a short padding', () => {
    const quiet = Array<number>(20).fill(5);
    const padding = Array<number>(8).fill(5);

    expect(trimmed([...quiet, 9000, 0, -9000, ...quiet])).toEqual([
      ...padding,
      9000,
      0,
      -9000,
      ...padding,
    ]);
  });

  it('empties a clip that is all silence', () => {
    expect(trimmed([0, 5, -5])).toEqual([]);
  });
});
