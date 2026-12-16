import { describe, expect, it } from 'vitest';
import { buildDubTrack, decodeWav } from './wav';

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
      { start: 0.5, audio_base64: await clip([3, 4]) },
      { start: 0, audio_base64: await clip([1, 2]) },
    ]);
    expect(await samplesOf(track)).toEqual([1, 2, 0, 0, 0, 3, 4]);
  });

  it('delays a clip instead of overlapping the previous one', async () => {
    const track = buildDubTrack([
      { start: 0, audio_base64: await clip([1, 2, 3]) },
      { start: 0.1, audio_base64: await clip([4]) },
    ]);
    expect(await samplesOf(track)).toEqual([1, 2, 3, 4]);
  });

  it('rejects mixed sample rates and empty input', async () => {
    const first = { start: 0, audio_base64: await clip([1]) };
    const other = { start: 1, audio_base64: await clip([1], 20) };
    expect(() => buildDubTrack([first, other])).toThrow('sample rates');
    expect(() => buildDubTrack([])).toThrow('no audio');
  });
});
