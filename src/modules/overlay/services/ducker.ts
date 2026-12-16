/** Lowers the video's own audio and puts the user's volume back afterwards. */
export function createDucker() {
  let video: HTMLVideoElement | null = null;
  let base = 1;
  let applied = -1;

  const restore = () => {
    if (video) video.volume = base;
    video = null;
    applied = -1;
  };

  const duck = (target: HTMLVideoElement, percent: number) => {
    if (video !== target) {
      restore();
      video = target;
      base = target.volume;
    } else if (Math.abs(target.volume - applied) > 0.01) {
      // The user moved the player's volume; treat it as the new original.
      base = target.volume;
    }
    applied = (base * percent) / 100;
    if (Math.abs(target.volume - applied) > 0.001) target.volume = applied;
  };

  return { duck, restore };
}
