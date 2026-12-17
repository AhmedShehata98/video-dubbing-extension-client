import type { PipelineStep } from '@/shared/api/types';
import { cn } from '@/shared/lib/cn';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { JobInput } from '@/shared/messaging/types';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Card, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';

type StepState = 'idle' | 'processing' | 'done';

const STATE_LABELS: Record<StepState, string> = {
  idle: 'Idle',
  processing: 'Processing',
  done: 'Done',
};

interface ProcessingScreenProps {
  tabId: number;
  input: JobInput;
  currentStep?: PipelineStep;
}

/**
 * Stitch 08 and 09. The server reports which step it is on, but no percentage or
 * time estimate.
 */
export function ProcessingScreen({ tabId, input, currentStep }: ProcessingScreenProps) {
  const language = LANGUAGES[input.targetLanguage].name;
  const steps: { id: PipelineStep; label: string }[] = [
    { id: 'transcript', label: 'Fetch transcript' },
    { id: 'translation', label: `Translate to ${language}` },
  ];
  if (input.mode !== 'captions') steps.push({ id: 'tts', label: 'Prepare voice' });
  // Steps run in order, so everything before the current one is done.
  const currentIndex = steps.findIndex((step) => step.id === currentStep);

  return (
    <Screen
      header={
        <BrandHeader status="Pipeline // Active">
          <Badge>{language}</Badge>
        </BrandHeader>
      }
      footer={
        <Button
          variant="secondary"
          onClick={() => void sendToBackground({ type: 'job/cancel', tabId })}
        >
          Cancel
        </Button>
      }
    >
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="text-headline-lg">Preparing your lecture</h1>
        <p role="status" className="text-body-md text-on-surface-variant">
          Working on it. Long videos can take several minutes.
        </p>
      </div>
      <Card>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => {
            let state: StepState = 'idle';
            if (index < currentIndex) state = 'done';
            if (index === currentIndex) state = 'processing';
            return (
              <li
                key={step.id}
                aria-current={state === 'processing' ? 'step' : undefined}
                className="flex items-center gap-3 text-body-md"
              >
                <StepMarker state={state} number={index + 1} />
                <span className={cn('flex-1', state === 'idle' && 'text-on-surface-variant')}>
                  {step.label}
                </span>
                <SpecLabel className={state === 'idle' ? 'text-label' : 'text-accent'}>
                  {STATE_LABELS[state]}
                </SpecLabel>
              </li>
            );
          })}
        </ol>
      </Card>
      <div className="flex flex-col gap-2">
        <div
          role="progressbar"
          aria-label="Processing"
          className="h-3 w-full overflow-hidden border border-outline-variant bg-surface-high"
        >
          <div className="h-full w-1/3 animate-indeterminate bg-highlight" />
        </div>
        {currentIndex >= 0 && (
          <SpecLabel>
            Step {currentIndex + 1} of {steps.length}
          </SpecLabel>
        )}
      </div>
      <p className="border border-secondary bg-secondary-container p-3.5 text-body-md text-on-secondary-container">
        You can close this popup and keep watching. It starts automatically when ready.
      </p>
    </Screen>
  );
}

function StepMarker({ state, number }: { state: StepState; number: number }) {
  return (
    <span
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center border font-mono text-label-sm',
        state === 'idle' && 'border-outline-variant bg-surface text-label',
        state === 'processing' && 'animate-pulse border-highlight bg-primary text-on-primary',
        state === 'done' && 'border-secondary bg-secondary-container text-secondary',
      )}
    >
      {state === 'done' ? (
        <Icon name="check" className="size-4" />
      ) : (
        String(number).padStart(2, '0')
      )}
    </span>
  );
}
