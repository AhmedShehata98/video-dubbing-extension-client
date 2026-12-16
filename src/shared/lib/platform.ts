export type Platform = 'youtube' | 'udemy';

export interface VideoRef {
  platform: Platform;
  videoId: string;
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);

/** Mirrors the server's URL rules so unsupported pages are caught before a request. */
export function parseVideoUrl(url: string | undefined): VideoRef | null {
  if (!url || !URL.canParse(url)) return null;
  const { protocol, hostname, pathname, searchParams } = new URL(url);
  if (protocol !== 'https:') return null;

  if (YOUTUBE_HOSTS.has(hostname)) {
    const videoId =
      pathname === '/watch'
        ? searchParams.get('v')
        : /^\/(?:shorts|live)\/([\w-]+)/.exec(pathname)?.[1];
    return videoId ? { platform: 'youtube', videoId } : null;
  }

  if (hostname === 'udemy.com' || hostname.endsWith('.udemy.com')) {
    const videoId = /^\/course\/[^/]+\/.*lecture\/(\d+)/.exec(pathname)?.[1];
    return videoId ? { platform: 'udemy', videoId } : null;
  }

  return null;
}

export function isSameVideo(a: string | undefined, b: string | undefined): boolean {
  const first = parseVideoUrl(a);
  const second = parseVideoUrl(b);
  return first?.platform === second?.platform && first?.videoId === second?.videoId;
}
