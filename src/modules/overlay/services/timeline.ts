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

export interface ClipPosition {
  index: number;
  /** Seconds into the clip's audio. */
  offset: number;
  /** How much faster than the video the clip plays to fit before the next one. */
  speed: number;
}

export function clipAt(clips: readonly Timed[], time: number): ClipPosition | null {
  const index = lastStarted(clips, time);
  const clip = clips[index];
  if (!clip) return null;
  const slot = (clips[index + 1]?.start ?? Infinity) - clip.start;
  const speed = Math.min(Math.max(clip.duration / slot, 1), MAX_SPEED_UP);
  const offset = (time - clip.start) * speed;
  return offset < clip.duration ? { index, offset, speed } : null;
}
