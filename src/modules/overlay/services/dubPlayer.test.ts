import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DubPlayer } from './dubPlayer';

class FakeAudio {
  static last: FakeAudio;
  currentTime = 0;
  playbackRate = 1;
  paused = true;
  ended = false;
  src = '';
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

const clips = [{ id: 0, start: 0, end: 10, duration: 10, audio_base64: '' }];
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
});
