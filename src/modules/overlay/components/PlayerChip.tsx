import { cn } from '@/shared/lib/cn';
import { Icon } from '@/shared/ui/Icon';

interface PlayerChipProps {
  code: string;
  isDubbingOn: boolean;
  volume: number;
  isCaptionHidden: boolean;
  onToggle: () => void;
  onVolumeChange: (volume: number) => void;
  onShowCaptions: () => void;
}

/** Stitch 20, floated above the player bar rather than inserted into the site's controls. */
export function PlayerChip(props: PlayerChipProps) {
  const { code, isDubbingOn, volume, isCaptionHidden } = props;
  return (
    <div className="pointer-events-auto absolute top-3 right-3 flex items-center gap-2.5 border border-highlight/70 bg-scrim/80 px-3 py-1.5 text-on-primary">
      <span className="inline-flex items-center gap-1.5 font-mono text-spec font-bold">
        <span className={cn('size-2', isDubbingOn ? 'bg-secondary' : 'bg-outline')} />
        {code.toUpperCase()} dub
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={isDubbingOn}
        aria-label="Toggle dubbing"
        onClick={props.onToggle}
        className={cn(
          'inline-flex h-4 w-8 cursor-pointer items-center border p-px',
          isDubbingOn ? 'border-highlight bg-primary' : 'border-outline bg-surface-mid',
        )}
      >
        <span className={cn('size-3', isDubbingOn ? 'translate-x-4 bg-on-primary' : 'bg-label')} />
      </button>
      <span className="h-3.5 w-px bg-on-primary/25" />
      <label className="flex items-center gap-1.5" title="Original audio volume">
        <Icon name="recordVoice" className="size-3.5" />
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          aria-label="Original audio volume"
          onChange={(event) => props.onVolumeChange(Number(event.target.value))}
          className="bp-range w-16"
        />
        <span className="font-mono text-spec tabular-nums">{volume}%</span>
      </label>
      {isCaptionHidden && (
        <button
          type="button"
          aria-label="Show captions"
          onClick={props.onShowCaptions}
          className="cursor-pointer"
        >
          <Icon name="subtitles" className="size-4" />
        </button>
      )}
    </div>
  );
}
