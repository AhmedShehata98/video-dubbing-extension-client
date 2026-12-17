import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { useVoices } from '../hooks/useVoices';

interface VoiceListProps {
  selected: string | null;
  onSelect: (voice: string) => void;
}

export function VoiceList({ selected, onSelect }: VoiceListProps) {
  const { state, retry, toggleSample, sample, sampleError } = useVoices();

  if (state.status === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-2">
        <span className="text-body-sm text-on-surface-variant">
          Loading voices… The first load downloads the model.
        </span>
        <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
        <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col gap-2 border border-error bg-error-container p-3">
        <p className="text-body-sm text-on-error-container">{state.message}</p>
        <Button variant="secondary" icon="refresh" onClick={retry}>
          Retry
        </Button>
      </div>
    );
  }
  if (!state.voices.length) {
    return <p className="text-body-sm text-on-surface-variant">The server has no voices.</p>;
  }

  const active = selected ?? state.voices[0];
  return (
    <>
      <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
        {state.voices.map((voice) => {
          const isSelected = voice === active;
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
      {sampleError && (
        <p role="alert" className="text-body-sm text-error">
          {sampleError}
        </p>
      )}
    </>
  );
}
