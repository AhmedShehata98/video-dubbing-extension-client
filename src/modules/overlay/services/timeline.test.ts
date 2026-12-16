import { describe, expect, it } from 'vitest';
import { captionAt, clipAt } from './timeline';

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

describe('clipAt', () => {
  it('returns the offset into the clip', () => {
    expect(clipAt(items, 2)).toEqual({ index: 0, offset: 1, speed: 1 });
  });

  it('speeds up a clip that is longer than its slot', () => {
    const clips = [
      { start: 0, duration: 2.4 },
      { start: 2, duration: 1 },
    ];
    expect(clipAt(clips, 1)).toEqual({ index: 0, offset: 1.2, speed: 1.2 });
  });

  it('caps the speed up', () => {
    const clips = [
      { start: 0, duration: 4 },
      { start: 2, duration: 1 },
    ];
    expect(clipAt(clips, 1)?.speed).toBe(1.3);
  });

  it('is silent between clips', () => {
    expect(clipAt(items, 4)).toBeNull();
  });
});
