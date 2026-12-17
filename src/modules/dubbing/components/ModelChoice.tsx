import { BUILTIN_MODELS, useTtsModels } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { Icon } from '@/shared/ui/Icon';
import { SpecLabel } from '@/shared/ui/SpecLabel';

interface ModelChoiceProps {
  chosen: string[];
  onChange: (chosen: string[]) => void;
}

/** Which dubbing models to download on first use; at least one stays chosen. */
export function ModelChoice({ chosen, onChange }: ModelChoiceProps) {
  const { state } = useTtsModels();
  const toggle = (name: string) => {
    const next = chosen.includes(name) ? chosen.filter((item) => item !== name) : [...chosen, name];
    if (next.length) onChange(next);
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5">
        <SpecLabel>Dubbing voice models to download</SpecLabel>
      </legend>
      {BUILTIN_MODELS.map(({ name, label, summary }) => {
        const isChosen = chosen.includes(name);
        // Unknown until the server answers; choosing stays possible without it.
        const reason =
          state.status === 'ready'
            ? state.models.find((model) => model.name === name)?.unavailable_reason
            : null;
        return (
          <button
            key={name}
            type="button"
            role="checkbox"
            aria-checked={isChosen}
            disabled={Boolean(reason) && !isChosen}
            onClick={() => toggle(name)}
            className={cn(
              'flex cursor-pointer items-start justify-between gap-2 border p-3 text-left',
              'disabled:cursor-not-allowed disabled:opacity-60',
              isChosen
                ? 'border-highlight bg-primary-container text-on-primary-container'
                : 'border-outline-variant bg-surface-low enabled:hover:border-highlight',
            )}
          >
            <span className="flex flex-col gap-1">
              <span className="text-title-sm">{label}</span>
              <span className="text-body-sm opacity-80">{summary}</span>
              {reason && <span className="text-body-sm break-words text-error">{reason}</span>}
            </span>
            {isChosen && <Icon name="checkBox" className="size-4.5" />}
          </button>
        );
      })}
    </fieldset>
  );
}
