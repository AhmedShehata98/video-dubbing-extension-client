import { cn } from '@/shared/lib/cn';
import { LANGUAGES, type LanguageCode } from '@/shared/lib/languages';

/** Bar heights of the voice-over waveform, in percent. An illustration, not real audio. */
const WAVE = [30, 55, 80, 45, 95, 65, 35, 70, 100, 60, 40, 75, 50, 85, 30, 55, 70, 40];

interface VideoFrameProps {
  language: LanguageCode;
  hasCaptions: boolean;
  hasDubbing: boolean;
  captionStyle?: {
    fontSize: number;
    backgroundOpacity: number;
    position: 'top' | 'bottom' | 'draggable';
    isOriginalLineShown: boolean;
  };
  /** Sets the shape of the frame. */
  className?: string;
}

/** A miniature of the player, showing what the viewer will get in the chosen language. */
export function VideoFrame(props: VideoFrameProps) {
  const { language, hasCaptions, hasDubbing, captionStyle, className = 'aspect-video' } = props;
  const { native, isRtl, sample } = LANGUAGES[language];
  const isTop = captionStyle?.position === 'top';

  return (
    <figure
      aria-label="Preview"
      className={cn(
        'relative w-full shrink-0 overflow-hidden rounded-lg bg-stage text-on-primary ring-1 ring-outline-variant',
        className,
      )}
    >
      {hasDubbing && (
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-2.5">
          <span aria-hidden="true" className="flex h-5 items-center gap-0.5">
            {WAVE.map((height, index) => (
              <span
                key={index}
                className="w-0.5 rounded-full bg-success"
                style={{ height: `${height}%` }}
              />
            ))}
          </span>
          <span lang={language} className="rounded-full bg-on-primary/15 px-2 text-label-sm">
            {native}
          </span>
        </div>
      )}
      {hasCaptions && (
        <figcaption
          className={cn(
            'absolute inset-x-0 flex justify-center px-3',
            isTop ? (hasDubbing ? 'top-10' : 'top-3') : 'bottom-4',
          )}
        >
          <span
            className="rounded px-2.5 py-1 text-center"
            style={{
              backgroundColor: `rgb(0 0 0 / ${captionStyle?.backgroundOpacity ?? 75}%)`,
            }}
          >
            <span
              dir={isRtl ? 'rtl' : 'ltr'}
              lang={language}
              className="line-clamp-2 text-title-sm"
              style={captionStyle && { fontSize: captionStyle.fontSize, lineHeight: 1.5 }}
            >
              {sample}
            </span>
            {captionStyle?.isOriginalLineShown && (
              <span lang="en" className="line-clamp-1 text-label-sm text-on-primary/75">
                {LANGUAGES.en.sample}
              </span>
            )}
          </span>
        </figcaption>
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-on-primary/20">
        <span className="block h-full w-2/5 bg-primary" />
      </span>
    </figure>
  );
}
