import { wavBlob } from '@/shared/lib/audio';
import type { AudioSegment } from '@/shared/api/types';
import { clipAt } from './timeline';

const CORRECT_DRIFT_SECONDS = 0.35;
/** Beyond this the user is told, and can resync. */
const REPORT_DRIFT_SECONDS = 1.5;
/** Video time never moves this far between two ticks unless the user seeks. */
const SEEK_SECONDS = 1;

export interface DubFrame {
  dubTime: number | null;
  drift: number;
}

/** Plays the voice-over clips in step with a video element. */
export class DubPlayer {
  private readonly clips: AudioSegment[];
  private readonly audio = new Audio();
  private current = -1;
  private videoTime = 0;
  private url: string | undefined;
  isBlocked = false;

  constructor(clips: AudioSegment[]) {
    this.clips = [...clips].sort((a, b) => a.start - b.start);
  }

  sync(video: HTMLVideoElement, isAudible: boolean): DubFrame {
    const hasSeeked = Math.abs(video.currentTime - this.videoTime) > SEEK_SECONDS;
    this.videoTime = video.currentTime;
    const position = isAudible ? clipAt(this.clips, video.currentTime) : null;
    const clip = position && this.clips[position.index];
    if (!position || !clip) {
      this.audio.pause();
      return { dubTime: null, drift: 0 };
    }

    const isNewClip = position.index !== this.current;
    if (isNewClip) this.load(position.index, clip);
    this.audio.playbackRate = video.playbackRate * position.speed;

    const isRepositioned = isNewClip || hasSeeked;
    const lag = isRepositioned ? 0 : (position.offset - this.audio.currentTime) / position.speed;
    const isSmallDrift =
      Math.abs(lag) > CORRECT_DRIFT_SECONDS && Math.abs(lag) <= REPORT_DRIFT_SECONDS;
    if (isRepositioned || isSmallDrift) this.audio.currentTime = position.offset;

    if (video.paused || video.seeking) {
      this.audio.pause();
    } else if (this.audio.paused && !this.audio.ended) {
      this.play();
    }

    const drift = Math.abs(lag) > REPORT_DRIFT_SECONDS ? lag : 0;
    return { dubTime: video.currentTime - drift, drift };
  }

  resync(): void {
    // Forgetting the clip makes the next sync seek to the right place.
    this.current = -1;
  }

  dispose(): void {
    this.audio.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.audio.removeAttribute('src');
    this.current = -1;
  }

  private load(index: number, clip: AudioSegment) {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(wavBlob(clip.audio_base64));
    this.audio.src = this.url;
    this.current = index;
  }

  private play() {
    this.audio.play().then(
      () => {
        this.isBlocked = false;
      },
      (error: unknown) => {
        // Pausing right after play() also rejects; only autoplay blocking matters.
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          this.isBlocked = true;
        }
      },
    );
  }
}
