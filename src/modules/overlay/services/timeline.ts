/** Pure timing rules for captions and the voice-over. */
export const MAX_SPEED_UP = 1.3;

export interface Timed {
  start: number;
  duration: number;
}

/** Index of the last item that has started at `time`, or -1. */
function lastStarted(items: readonly Timed[], time: number): number {
  let low = 0;
  let high = items.length - 1;
  let found = -1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if ((items[middle]?.start ?? Infinity) <= time) {
      found = middle;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return found;
}

export function captionAt(items: readonly Timed[], time: number): number {
  const index = lastStarted(items, time);
  const item = items[index];
  return item && time < item.start + item.duration ? index : -1;
}

/** Pause between queued clips; also absorbs the player's tick and audio start delay. */
export const QUEUE_GAP_SECONDS = 0.15;

export interface Scheduled extends Timed {
  /** How much faster than the video the clip plays. */
  speed: number;
}

/**
 * Plans when each clip plays. A clip starts at its caption time, or after the
 * previous one has finished, and speeds up (to a limit) when it would otherwise
 * delay the next one. No clip is ever replaced before its end.
 */
export function scheduleClips(clips: readonly Timed[]): Scheduled[] {
  let earliest = 0;
  return clips.map(({ start: captionStart, duration }, index) => {
    const start = Math.max(captionStart, earliest);
    const slot = (clips[index + 1]?.start ?? Infinity) - QUEUE_GAP_SECONDS - start;
    const speed = slot > 0 ? Math.min(Math.max(duration / slot, 1), MAX_SPEED_UP) : MAX_SPEED_UP;
    earliest = start + duration / speed + QUEUE_GAP_SECONDS;
    return { start, duration, speed };
  });
}

export interface ClipPosition {
  index: number;
  /** Seconds into the clip's audio. */
  offset: number;
  speed: number;
}

export function clipAt(clips: readonly Scheduled[], time: number): ClipPosition | null {
  const index = lastStarted(clips, time);
  const clip = clips[index];
  if (!clip) return null;
  const offset = (time - clip.start) * clip.speed;
  return offset < clip.duration ? { index, offset, speed: clip.speed } : null;
}
