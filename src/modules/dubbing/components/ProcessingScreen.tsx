import type { PipelineStep } from '@/shared/api/types';
import { cn } from '@/shared/lib/cn';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { JobInput } from '@/shared/messaging/types';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Card, Screen } from '@/shared/ui/layout';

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
        <BrandHeader>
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
                <span
                  className={cn(
                    'text-label-sm',
                    state === 'idle' ? 'text-on-surface-variant' : 'text-primary',
                  )}
                >
                  {STATE_LABELS[state]}
                </span>
              </li>
            );
          })}
        </ol>
      </Card>
      <div
        role="progressbar"
        aria-label="Processing"
        className="h-2.5 w-full overflow-hidden rounded-full bg-surface-high"
      >
        <div className="h-full w-1/3 animate-indeterminate rounded-full bg-primary" />
      </div>
      <p className="rounded-md bg-secondary-container p-3.5 text-body-md text-on-secondary-container">
        You can close this popup and keep watching. It starts automatically when ready.
      </p>
    </Screen>
  );
}

function StepMarker({ state, number }: { state: StepState; number: number }) {
  if (state === 'done') return <Icon name="checkCircle" className="size-7 text-primary" />;
  if (state === 'processing') {
    return (
      <span className="size-7 shrink-0 animate-spin rounded-full border-2 border-surface-high border-t-primary" />
    );
  }
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-mid text-label-sm text-on-surface-variant">
      {number}
    </span>
  );
}
