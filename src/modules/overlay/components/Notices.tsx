import { errorCopy } from '@/shared/lib/errorCopy';
import type { ApiErrorInfo } from '@/shared/api/types';
import { Icon } from '@/shared/ui/Icon';

const CARD =
  'pointer-events-auto absolute bottom-16 left-1/2 w-96 max-w-full -translate-x-1/2 animate-fade-in border border-highlight/70 bg-scrim/80 p-4 text-on-primary';

/** Stitch 22. */
export function CaptionSkeleton({ language }: { language: string }) {
  return (
    <div role="status" className={`${CARD} flex flex-col items-center gap-2`}>
      <div className="h-3 w-4/5 animate-pulse bg-on-primary/40" />
      <div className="h-2.5 w-3/5 animate-pulse bg-on-primary/25" />
      <span className="font-mono text-spec text-accent uppercase">Preparing {language}…</span>
    </div>
  );
}

interface OverlayErrorProps {
  error: ApiErrorInfo;
  onRetry: () => void;
  onDismiss: () => void;
}

/** Stitch 23. */
export function OverlayError({ error, onRetry, onDismiss }: OverlayErrorProps) {
  const { title, hint, canRetry } = errorCopy(error.code);
  return (
    <div role="alert" className={`${CARD} flex flex-col gap-2`}>
      <div className="flex items-center gap-2 text-title-sm">
        <Icon name="warning" className="size-4.5 text-warning" />
        {title}
      </div>
      <p className="text-body-sm break-words text-on-primary/80">{hint ?? error.message}</p>
      <div className="flex justify-end gap-2 text-label-sm">
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer border border-outline-variant px-3 py-1.5 hover:border-highlight"
        >
          Dismiss
        </button>
        {canRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer border border-primary-border bg-primary px-3 py-1.5"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
