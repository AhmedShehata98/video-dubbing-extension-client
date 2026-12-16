/** Where the video is on YouTube and Udemy. */
export function findVideo(): HTMLVideoElement | null {
  return (
    document.querySelector<HTMLVideoElement>('#movie_player video') ??
    document.querySelector('video')
  );
}

/** The element that goes fullscreen with the video, so the overlay does too. */
export function findPlayer(video: HTMLVideoElement): HTMLElement | null {
  return (
    video.closest<HTMLElement>('#movie_player') ??
    video.closest<HTMLElement>('[class*="video-player--container"]') ??
    video.parentElement
  );
}

export function isShowingAd(video: HTMLVideoElement): boolean {
  return video.closest('.ad-showing') !== null;
}
