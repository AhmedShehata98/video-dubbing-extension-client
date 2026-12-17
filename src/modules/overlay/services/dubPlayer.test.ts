import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { encodeWav } from '@/shared/lib/wav';
import { DubPlayer } from './dubPlayer';

class FakeAudio {
  static last: FakeAudio;
  currentTime = 0;
  playbackRate = 1;
  volume = 1;
  paused = true;
  ended = false;
  private url = '';
  get src() {
    return this.url;
  }
  /** Like a real element, a new source starts from the beginning, not playing. */
  set src(url: string) {
    this.url = url;
    this.currentTime = 0;
    this.paused = true;
  }
  constructor() {
    FakeAudio.last = this;
  }
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  removeAttribute() {}
}

async function clip(id: number, start: number, seconds: number) {
  const samples = new Int16Array(seconds * 100).fill(10_000);
  const bytes = new Uint8Array(await encodeWav({ sampleRate: 100, samples }).arrayBuffer());
  return {
    id,
    start,
    end: start + seconds,
    duration: seconds,
    audio_base64: btoa(String.fromCharCode(...bytes)),
  };
}

const clips = [await clip(0, 0, 10)];
// The first clip is longer than its slot, so the second is queued behind it.
const queued = [await clip(0, 0, 4), await clip(1, 2, 2)];
/** When the second queued clip starts: 4 s at 1.3x, then the gap. */
const SECOND_START = 4 / 1.3 + 0.15;
const videoAt = (currentTime: number) =>
  ({ currentTime, playbackRate: 1, paused: false, seeking: false }) as HTMLVideoElement;

beforeEach(() => {
  vi.stubGlobal('Audio', FakeAudio);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:clip');
  vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('DubPlayer', () => {
  it('follows a seek inside one clip without reporting drift', () => {
    const player = new DubPlayer(clips);
    player.sync(videoAt(0.5), true);

    const frame = player.sync(videoAt(8), true);

    expect(FakeAudio.last.currentTime).toBe(8);
    expect(frame.drift).toBe(0);
  });

  it('reports audio that has fallen far behind, and resync repairs it', () => {
    const player = new DubPlayer(clips);
    // Small steps, as during playback, while the audio stays at its first position.
    for (let time = 0; time <= 2; time += 0.1) player.sync(videoAt(time), true);
    FakeAudio.last.currentTime = 0;

    expect(player.sync(videoAt(2.1), true).drift).toBeCloseTo(2.1);

    player.resync();
    expect(player.sync(videoAt(2.2), true).drift).toBe(0);
    expect(FakeAudio.last.currentTime).toBeCloseTo(2.2);
  });

  it('lets a long clip finish, then plays the next one from its beginning', () => {
    const player = new DubPlayer(queued);
    for (let time = 0; time < SECOND_START; time += 0.1) {
      player.sync(videoAt(time), true);
      FakeAudio.last.currentTime = Math.min(time * 1.3, 4);
    }

    player.sync(videoAt(SECOND_START + 0.05), true);

    expect(FakeAudio.last.currentTime).toBe(0);
    expect(FakeAudio.last.paused).toBe(false);
  });

  it('does not cut the last words when the audio runs slightly late', () => {
    const player = new DubPlayer(queued);
    player.sync(videoAt(2.5), true);
    FakeAudio.last.currentTime = 3.8;

    player.sync(videoAt(3.1), true); // past the planned end, in the gap
    expect(FakeAudio.last.paused).toBe(false);

    player.sync(videoAt(SECOND_START + 0.05), true); // the next clip is due
    expect(FakeAudio.last.currentTime).toBe(3.8);
  });

  it('finishes a clip that is well behind, then starts the next one from its beginning', () => {
    const player = new DubPlayer(queued);
    player.sync(videoAt(2.5), true);
    FakeAudio.last.currentTime = 2.8;

    player.sync(videoAt(3.1), true);
    player.sync(videoAt(SECOND_START + 0.5), true);
    expect(FakeAudio.last.currentTime).toBe(2.8);

    FakeAudio.last.ended = true;
    player.sync(videoAt(SECOND_START + 0.6), true);
    expect(FakeAudio.last.currentTime).toBe(0);

    // It catches up by playing faster, never by jumping forward.
    expect(FakeAudio.last.playbackRate).toBe(1.3);
    player.sync(videoAt(SECOND_START + 0.7), true);
    expect(FakeAudio.last.currentTime).toBe(0);
  });

  it('resumes a late clip after a pause instead of dropping its end', () => {
    const player = new DubPlayer(queued);
    player.sync(videoAt(2.5), true);
    FakeAudio.last.currentTime = 2.8;

    player.sync({ ...videoAt(3.1), paused: true } as HTMLVideoElement, true);
    expect(FakeAudio.last.paused).toBe(true);

    player.sync(videoAt(SECOND_START + 0.1), true);
    expect(FakeAudio.last.paused).toBe(false);
    expect(FakeAudio.last.currentTime).toBe(2.8);
  });

  it('jumps into the middle of a clip after a seek', () => {
    const player = new DubPlayer(queued);
    player.sync(videoAt(0.5), true);

    player.sync(videoAt(SECOND_START + 1.5), true);

    expect(FakeAudio.last.currentTime).toBeCloseTo(1.5);
  });
});

describe('DubPlayer volume', () => {
  it('sets the voice-over volume and keeps it on the next clip', () => {
    const player = new DubPlayer(queued);
    player.setVolume(40);
    player.sync(videoAt(0), true);
    player.sync(videoAt(SECOND_START), true);
    expect(FakeAudio.last.volume).toBe(0.4);
  });
});
