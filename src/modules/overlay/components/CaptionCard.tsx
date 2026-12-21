import { useRef, useState, type PointerEvent } from 'react';
import type { Settings } from '@/modules/settings';
import { LANGUAGES, type LanguageCode } from '@/shared/lib/languages';
import { Icon, type IconName } from '@/shared/ui/Icon';

interface CardButtonProps {
  icon: IconName;
  label: string;
  onClick: () => void;
}

function CardButton({ icon, label, onClick }: CardButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-7 cursor-pointer items-center justify-center border border-transparent hover:border-highlight"
    >
      <Icon name={icon} className="size-4" />
    </button>
  );
}

function useDrag(isEnabled: boolean) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const origin = useRef<{ x: number; y: number } | null>(null);

  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!isEnabled) return;
      origin.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!origin.current) return;
      setOffset({ x: event.clientX - origin.current.x, y: event.clientY - origin.current.y });
    },
    onPointerUp: () => {
      origin.current = null;
    },
  };

  return { offset: isEnabled ? offset : { x: 0, y: 0 }, handlers };
}

interface CaptionCardProps {
  caption: { text: string; original: string | null } | null;
  settings: Settings;
  language: LanguageCode;
  sourceLanguage: string;
  title: string;
  isPaused: boolean;
  onTogglePause: () => void;
  onClose: () => void;
}

/** Stitch 18, 19 and 21. */
export function CaptionCard(props: CaptionCardProps) {
  const { caption, settings, language, sourceLanguage, title } = props;
  const { isPaused, onTogglePause, onClose } = props;
  const [isMinimized, setIsMinimized] = useState(false);
  const isDraggable = settings.position === 'draggable';
  const { offset, handlers } = useDrag(isDraggable);
  const anchor = settings.position === 'top' ? 'top-4' : 'bottom-16';
  const clamp = {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical' as const,
    WebkitLineClamp: settings.maxLines,
    overflow: 'hidden',
  };

  if (isMinimized) {
    return (
      <button
        type="button"
        onClick={() => setIsMinimized(false)}
        className={`pointer-events-auto absolute right-4 ${anchor} flex cursor-pointer items-center gap-2 animate-fade-in border border-highlight/70 bg-scrim/75 px-3 py-1.5 font-mono text-spec text-on-primary uppercase`}
      >
        <Icon name="subtitles" className="size-4" />
        {LANGUAGES[language].name} captions
      </button>
    );
  }

  return (
    <div
      className={`absolute inset-x-0 ${anchor} flex justify-center px-4`}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
    >
      <div
        className="group pointer-events-auto relative max-w-3xl animate-fade-in border border-highlight/70 px-4 py-2.5 text-center text-on-primary"
        style={{ backgroundColor: `rgb(0 0 0 / ${settings.backgroundOpacity}%)` }}
      >
        {/* Controls appear on hover or keyboard focus. */}
        <div className="absolute bottom-full left-1/2 mb-1 flex w-max min-w-full -translate-x-1/2 items-center justify-between gap-3 border border-highlight/70 bg-scrim/80 px-2 py-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100">
          <span
            className={`flex touch-none items-center gap-1.5 font-mono text-spec text-accent uppercase ${isDraggable ? 'cursor-move' : ''}`}
            {...handlers}
          >
            {isDraggable && <Icon name="dragIndicator" className="size-4" />}
            {title}
          </span>
          <span className="flex items-center">
            <CardButton
              icon={isPaused ? 'playArrow' : 'pause'}
              label={isPaused ? 'Resume translation' : 'Pause translation'}
              onClick={onTogglePause}
            />
            <CardButton icon="minimize" label="Minimize" onClick={() => setIsMinimized(true)} />
            <CardButton icon="close" label="Close captions" onClick={onClose} />
          </span>
        </div>
        {caption ? (
          <>
            <p
              dir={LANGUAGES[language].isRtl ? 'rtl' : 'ltr'}
              lang={language}
              className="font-bold text-balance"
              style={{ ...clamp, fontSize: settings.fontSize, lineHeight: 1.5 }}
            >
              {caption.text}
            </p>
            {settings.isOriginalLineShown && caption.original && (
              <p
                dir="auto"
                lang={sourceLanguage}
                className="text-body-sm text-on-primary/75"
                style={clamp}
              >
                {caption.original}
              </p>
            )}
          </>
        ) : (
          <p className="text-body-sm text-on-primary/60">{isPaused ? 'Paused' : '…'}</p>
        )}
      </div>
    </div>
  );
}
