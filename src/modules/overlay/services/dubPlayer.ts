import { base64ToBytes } from '@/shared/lib/audio';
import { decodeWav, encodeWav, trimSilence, type Pcm } from '@/shared/lib/wav';
import type { AudioSegment } from '@/shared/api/types';
import { clipAt, MAX_SPEED_UP, scheduleClips, type ClipPosition, type Scheduled } from './timeline';

const CORRECT_DRIFT_SECONDS = 0.35;
/** Beyond this the user is told, and can resync. */
const REPORT_DRIFT_SECONDS = 1.5;
/** Video time never moves this far between two ticks unless the user seeks. */
const SEEK_SECONDS = 1;
/** Further behind its plan than this, playback is stalled, not merely late. */
const MAX_LATE_SECONDS = 5;

export interface DubFrame {
  dubTime: number | null;
  drift: number;
}

/** Plays the voice-over clips in step with a video element. */
export class DubPlayer {
  private readonly audios: Pcm[];
  private readonly schedule: Scheduled[];
  private readonly audio = new Audio();
  private current = -1;
  /** Seconds of audio the current clip started behind its plan. */
  private lateness = 0;
  private videoTime = 0;
  private url: string | undefined;
  isBlocked = false;

  constructor(clips: AudioSegment[]) {
    const ordered = [...clips].sort((a, b) => a.start - b.start);
    this.audios = ordered.map((clip) => trimSilence(decodeWav(base64ToBytes(clip.audio_base64))));
    this.schedule = scheduleClips(
      this.audios.map(({ sampleRate, samples }, index) => ({
        start: ordered[index]?.start ?? 0,
        duration: samples.length / sampleRate,
      })),
    );
  }

  sync(video: HTMLVideoElement, isAudible: boolean): DubFrame {
    const hasSeeked = Math.abs(video.currentTime - this.videoTime) > SEEK_SECONDS;
    this.videoTime = video.currentTime;
    const isPlayingOn = isAudible && !hasSeeked && !video.paused && !video.seeking;
    const followUp = isPlayingOn ? this.followUp(video.currentTime) : null;
    if (followUp === 'finish') {
      if (this.audio.paused) this.play();
      return { dubTime: video.currentTime, drift: 0 };
    }
    // Pausing holds the current clip where it is, so a late one can still finish.
    if (isAudible && video.paused && !hasSeeked && this.current >= 0) {
      this.audio.pause();
      return { dubTime: video.currentTime, drift: 0 };
    }

    const planned = isAudible ? clipAt(this.schedule, video.currentTime) : null;
    const position = followUp ?? planned;
    if (!position) {
      this.audio.pause();
      return { dubTime: null, drift: 0 };
    }

    const isNewClip = position.index !== this.current;
    if (isNewClip) {
      this.load(position.index);
      this.lateness = followUp ? position.offset : 0;
    } else if (hasSeeked) {
      this.lateness = 0;
    }
    const isLate = this.lateness > CORRECT_DRIFT_SECONDS * position.speed;
    this.audio.playbackRate = video.playbackRate * (isLate ? MAX_SPEED_UP : position.speed);

    const isRepositioned = isNewClip || hasSeeked;
    const target = Math.max(position.offset - this.lateness, 0);
    const lag = isRepositioned ? 0 : (target - this.audio.currentTime) / position.speed;
    const isSmallDrift =
      Math.abs(lag) > CORRECT_DRIFT_SECONDS && Math.abs(lag) <= REPORT_DRIFT_SECONDS;
    if (isRepositioned || isSmallDrift) this.audio.currentTime = target;

    if (video.paused || video.seeking) {
      this.audio.pause();
    } else if (this.audio.paused && !this.audio.ended) {
      this.play();
    }

    const drift = Math.abs(lag) > REPORT_DRIFT_SECONDS ? lag : 0;
    return { dubTime: video.currentTime - drift, drift };
  }

  setVolume(percent: number): void {
    this.audio.volume = percent / 100;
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

  /**
   * During normal playback a clip that runs late is finished, and the one after
   * it starts from its beginning, so no words are cut or skipped. Returns null
   * when the plan can simply be followed.
   */
  private followUp(time: number): ClipPosition | 'finish' | null {
    const clip = this.schedule[this.current];
    if (!clip || time < clip.start) return null;
    const next = this.schedule[this.current + 1];
    const isNextDue = next !== undefined && time >= next.start;
    const isOver = isNextDue || time >= clip.start + clip.duration / clip.speed;

    const remaining = clip.duration - this.audio.currentTime;
    const isUnfinished =
      time <= clip.start + clip.duration / clip.speed + MAX_LATE_SECONDS &&
      !this.audio.ended &&
      remaining > 0 &&
      remaining <= MAX_LATE_SECONDS * clip.speed;
    if (isOver && isUnfinished) return 'finish';

    if (!isNextDue || time - next.start > MAX_LATE_SECONDS) return null;
    const offset = (time - next.start) * next.speed;
    return { index: this.current + 1, offset, speed: next.speed };
  }

  private load(index: number) {
    const pcm = this.audios[index];
    if (!pcm) return;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(encodeWav(pcm));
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
