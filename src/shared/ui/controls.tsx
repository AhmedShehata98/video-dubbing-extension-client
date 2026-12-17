import { useId } from 'react';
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
  const selected = options.findIndex((option) => option.value === value);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative grid auto-cols-fr grid-flow-col gap-1 border border-outline bg-surface-mid p-1"
    >
      {/* One marker for all options, so it can slide to the chosen one. */}
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 border border-highlight bg-primary transition-transform duration-200 ease-out"
        style={{
          width: `calc((100% - ${8 + (options.length - 1) * 4}px) / ${options.length})`,
          transform: `translateX(calc(${selected * 100}% + ${selected * 4}px))`,
        }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'relative min-h-9 cursor-pointer px-2 text-label-sm transition-colors duration-200',
            option.value === value
              ? 'font-semibold text-on-primary'
              : 'text-on-surface-variant hover:text-on-surface',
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
          'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border p-0.5 transition-colors duration-200',
          isOn ? 'border-highlight bg-primary' : 'border-outline bg-surface-mid',
        )}
      >
        <span
          className={cn(
            'size-4.5 transition duration-200 ease-out',
            isOn ? 'translate-x-5 bg-on-primary' : 'bg-label',
          )}
        />
      </button>
    </label>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
}

export function TextField({ label, value, onChange, placeholder, hint, error }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}>
        <SpecLabel>{label}</SpecLabel>
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={note ? noteId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'min-h-11 border bg-surface-low px-3 font-mono text-body-sm text-on-surface outline-none transition-colors duration-150',
          'placeholder:text-on-surface-variant focus:border-highlight',
          error ? 'border-error' : 'border-outline-variant',
        )}
      />
      {note && (
        <p
          id={noteId}
          className={cn('text-body-sm', error ? 'text-error' : 'text-on-surface-variant')}
        >
          {note}
        </p>
      )}
    </div>
  );
}
