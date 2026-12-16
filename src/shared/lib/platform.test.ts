import { describe, expect, it } from 'vitest';
import { isSameVideo, parseVideoUrl } from './platform';

describe('parseVideoUrl', () => {
  it.each([
    ['https://www.youtube.com/watch?v=abc12345678&t=10s', 'youtube', 'abc12345678'],
    ['https://www.youtube.com/shorts/abc12345678', 'youtube', 'abc12345678'],
    ['https://www.udemy.com/course/clean-arch/learn/lecture/4242#overview', 'udemy', '4242'],
  ])('reads %s', (url, platform, videoId) => {
    expect(parseVideoUrl(url)).toEqual({ platform, videoId });
  });

  it.each([
    'https://www.youtube.com/',
    'https://www.udemy.com/course/clean-arch/',
    'https://example.com/watch?v=abc',
    'https://notudemy.com/course/a/learn/lecture/1',
    'chrome://extensions',
    undefined,
  ])('rejects %s', (url) => {
    expect(parseVideoUrl(url)).toBeNull();
  });

  it('ignores timestamps when comparing videos', () => {
    const base = 'https://www.youtube.com/watch?v=abc12345678';
    expect(isSameVideo(base, `${base}&t=5s`)).toBe(true);
    expect(isSameVideo(base, 'https://www.youtube.com/watch?v=zzz12345678')).toBe(false);
  });
});
