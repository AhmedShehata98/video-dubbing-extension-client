import { base64ToBytes } from '@/shared/lib/audio';
import { decodeWav, encodeWav, trimSilence } from '@/shared/lib/wav';

export interface Clip {
  start: number;
  audio_base64: string;
}

/**
 * Places every clip at its start time on a silent track, without its edge
 * silence. A clip that runs past the next one's start pushes it later, so no
 * speech is cut or overlapped.
 */
export function buildDubTrack(clips: Clip[]): Blob {
  if (!clips.length) throw new Error('There is no audio to export');
  const ordered = [...clips].sort((a, b) => a.start - b.start);
  const decoded = ordered.map((clip) => ({
    start: clip.start,
    pcm: trimSilence(decodeWav(base64ToBytes(clip.audio_base64))),
  }));

  const sampleRate = decoded[0]?.pcm.sampleRate ?? 0;
  let end = 0;
  const placed = decoded.map(({ start, pcm }) => {
    if (pcm.sampleRate !== sampleRate) throw new Error('Clips have different sample rates');
    const offset = Math.max(end, Math.round(start * sampleRate));
    end = offset + pcm.samples.length;
    return { offset, samples: pcm.samples };
  });

  const track = new Int16Array(end);
  for (const { offset, samples } of placed) track.set(samples, offset);
  return encodeWav({ sampleRate, samples: track });
}
