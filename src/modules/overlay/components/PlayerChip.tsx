import { cn } from '@/shared/lib/cn';
import { Icon, type IconName } from '@/shared/ui/Icon';

interface PlayerChipProps {
  code: string;
  isDubbingOn: boolean;
  dubVolume: number;
  /** null when the original audio is not being lowered. */
  originalVolume: number | null;
  isCaptionHidden: boolean;
  onToggle: () => void;
  onDubVolumeChange: (volume: number) => void;
  onOriginalVolumeChange: (volume: number) => void;
  onShowCaptions: () => void;
}

/** Stitch 20, floated above the player bar rather than inserted into the site's controls. */
export function PlayerChip(props: PlayerChipProps) {
  const { code, isDubbingOn, dubVolume, originalVolume, isCaptionHidden } = props;
  return (
    <div className="pointer-events-auto absolute top-3 right-3 flex items-center gap-2.5 animate-fade-in border border-highlight/70 bg-scrim/80 px-3 py-1.5 text-on-primary">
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
          'inline-flex h-4 w-8 cursor-pointer items-center border p-px transition-colors duration-200',
          isDubbingOn ? 'border-highlight bg-primary' : 'border-outline bg-surface-mid',
        )}
      >
        <span
          className={cn(
            'size-3 transition duration-200 ease-out',
            isDubbingOn ? 'translate-x-4 bg-on-primary' : 'bg-label',
          )}
        />
      </button>
      <span className="h-3.5 w-px bg-on-primary/25" />
      <VolumeControl
        icon="recordVoice"
        label="Dubbed voice volume"
        value={dubVolume}
        onChange={props.onDubVolumeChange}
      />
      {originalVolume !== null && (
        <VolumeControl
          icon="movie"
          label="Original audio volume"
          value={originalVolume}
          onChange={props.onOriginalVolumeChange}
        />
      )}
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

interface VolumeControlProps {
  icon: IconName;
  label: string;
  value: number;
  onChange: (value: number) => void;
}

function VolumeControl({ icon, label, value, onChange }: VolumeControlProps) {
  return (
    <label className="flex items-center gap-1.5" title={label}>
      <Icon name={icon} className="size-3.5" />
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="bp-range w-16"
      />
      <span className="w-8 font-mono text-spec tabular-nums">{value}%</span>
    </label>
  );
}
