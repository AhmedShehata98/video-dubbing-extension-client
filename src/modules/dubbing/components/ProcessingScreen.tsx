import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { JobInput } from '@/shared/messaging/types';
import { Button } from '@/shared/ui/Button';
import { Badge, BrandHeader, Card, Screen } from '@/shared/ui/layout';
import { modeLabel } from './modes';

/**
 * Stitch 08 and 09. The server answers once, when every step is finished, so
 * there is no current step, percentage or time estimate to show.
 */
export function ProcessingScreen({ tabId, input }: { tabId: number; input: JobInput }) {
  const language = LANGUAGES[input.targetLanguage].name;
  const steps = [
    'Fetch transcript',
    `Translate to ${language}`,
    ...(input.mode === 'captions' ? [] : ['Prepare voice']),
  ];

  return (
    <Screen
      header={
        <BrandHeader>
          <Badge>
            {modeLabel(input.mode)} · {language}
          </Badge>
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
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-body-md">
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-mid text-label-sm text-on-surface-variant">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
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
