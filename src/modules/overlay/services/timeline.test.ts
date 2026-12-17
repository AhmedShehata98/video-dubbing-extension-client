import { describe, expect, it } from 'vitest';
import { captionAt, clipAt, QUEUE_GAP_SECONDS, scheduleClips } from './timeline';

const items = [
  { start: 1, duration: 2 },
  { start: 5, duration: 2 },
];

describe('captionAt', () => {
  it.each([
    [0, -1],
    [1, 0],
    [2.9, 0],
    [3.5, -1],
    [6, 1],
    [9, -1],
  ])('at %s shows item %s', (time, index) => {
    expect(captionAt(items, time)).toBe(index);
  });
});

describe('scheduleClips', () => {
  it('keeps the caption times when every clip fits', () => {
    expect(scheduleClips(items)).toEqual([
      { start: 1, duration: 2, speed: 1 },
      { start: 5, duration: 2, speed: 1 },
    ]);
  });

  it('speeds up a clip that is a little longer than its slot', () => {
    const [first, second] = scheduleClips([
      { start: 0, duration: 2.4 },
      { start: 2 + QUEUE_GAP_SECONDS, duration: 1 },
    ]);

    expect(first?.speed).toBeCloseTo(1.2);
    expect(second?.start).toBeCloseTo(2 + QUEUE_GAP_SECONDS);
  });

  it('caps the speed up and delays the next clip instead of cutting', () => {
    const [first, second] = scheduleClips([
      { start: 0, duration: 3.9 },
      { start: 2, duration: 1 },
    ]);

    expect(first?.speed).toBe(1.3);
    expect(second?.start).toBeCloseTo(3 + QUEUE_GAP_SECONDS);
  });

  it('never starts a clip before the previous one ends, and recovers in a pause', () => {
    const planned = scheduleClips([
      { start: 0, duration: 5 },
      { start: 1, duration: 5 },
      { start: 2, duration: 1 },
      { start: 60, duration: 1 },
    ]);

    planned.slice(1).forEach((clip, index) => {
      const previous = planned[index];
      expect(clip.start).toBeGreaterThanOrEqual(
        (previous?.start ?? 0) + (previous?.duration ?? 0) / (previous?.speed ?? 1),
      );
    });
    expect(planned.at(-1)?.start).toBe(60);
  });
});

describe('clipAt', () => {
  const clips = scheduleClips(items);

  it('returns the offset into the clip', () => {
    expect(clipAt(clips, 2)).toEqual({ index: 0, offset: 1, speed: 1 });
  });

  it('applies the planned speed to the offset', () => {
    expect(clipAt([{ start: 0, duration: 4, speed: 1.3 }], 1)?.offset).toBeCloseTo(1.3);
  });

  it('is silent between clips', () => {
    expect(clipAt(clips, 4)).toBeNull();
  });
});
