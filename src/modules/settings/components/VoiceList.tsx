import { cn } from '@/shared/lib/cn';
import { Icon } from '@/shared/ui/Icon';
import { useVoiceSample } from '../hooks/useVoiceSample';

interface VoiceListProps {
  model: string;
  voices: string[];
  selected: string;
  onSelect: (voice: string) => void;
}

export function VoiceList({ model, voices, selected, onSelect }: VoiceListProps) {
  const { toggleSample, sample, sampleError } = useVoiceSample(model);

  return (
    <>
      <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
        {voices.map((voice) => {
          const isSelected = voice === selected;
          const status = sample?.voice === voice ? sample.status : null;
          const isPlaying = status === 'playing';
          return (
            <li
              key={voice}
              className={cn(
                'flex min-h-12 shrink-0 items-center justify-between gap-2 border px-3',
                isSelected
                  ? 'border-highlight bg-primary-container text-on-primary-container'
                  : 'border-outline-variant bg-surface-low',
              )}
            >
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(voice)}
                className="flex flex-1 cursor-pointer items-center gap-2.5 py-2 text-title-sm"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex size-4 shrink-0 items-center justify-center border',
                    isSelected ? 'border-2 border-highlight bg-primary' : 'border-outline',
                  )}
                >
                  {isSelected && <span className="size-2 bg-on-primary" />}
                </span>
                {voice}
              </button>
              <button
                type="button"
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${voice} sample`}
                disabled={status === 'loading'}
                onClick={() => toggleSample(voice)}
                className={cn(
                  'inline-flex size-9 cursor-pointer items-center justify-center border',
                  isSelected
                    ? 'border-highlight bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-mid text-on-surface',
                  status === 'loading' && 'animate-pulse',
                )}
              >
                <Icon name={isPlaying ? 'pause' : 'playArrow'} className="size-4.5" />
              </button>
            </li>
          );
        })}
      </ul>
      {sample?.status === 'loading' && (
        <p role="status" className="text-body-sm text-on-surface-variant">
          Preparing the sample. The first one loads the model, which can take a minute.
        </p>
      )}
      {sampleError && (
        <p role="alert" className="text-body-sm text-error">
          {sampleError}
        </p>
      )}
    </>
  );
}
