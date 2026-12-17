import { cn } from '@/shared/lib/cn';
import { SpecLabel } from './SpecLabel';

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>(props: SegmentedProps<T>) {
  const { label, options, value, onChange } = props;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid auto-cols-fr grid-flow-col gap-1 border border-outline bg-surface-mid p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'min-h-9 cursor-pointer border px-2 text-label-sm',
            option.value === value
              ? 'border-highlight bg-primary font-semibold text-on-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, min, max, unit, onChange }: SliderProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between">
        <SpecLabel>{label}</SpecLabel>
        <span className="font-mono text-label-sm text-accent tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="bp-range w-full"
      />
    </label>
  );
}

interface ToggleProps {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

export function Toggle({ label, isOn, onChange }: ToggleProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span className="text-body-md">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        onClick={() => onChange(!isOn)}
        className={cn(
          'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border p-0.5',
          isOn ? 'border-highlight bg-primary' : 'border-outline bg-surface-mid',
        )}
      >
        <span className={cn('size-4.5', isOn ? 'translate-x-5 bg-on-primary' : 'bg-label')} />
      </button>
    </label>
  );
}
