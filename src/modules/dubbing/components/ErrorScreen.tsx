import type { ApiErrorInfo } from '@/shared/api/types';
import { sendToBackground } from '@/shared/messaging/send';
import type { JobInput } from '@/shared/messaging/types';
import { Button, IconButton } from '@/shared/ui/Button';
import { Badge, BrandHeader, Screen, Status } from '@/shared/ui/layout';
import { errorCopy } from '@/shared/lib/errorCopy';

interface ErrorScreenProps {
  tabId: number;
  input: JobInput;
  error: ApiErrorInfo;
  onOpenSettings: () => void;
  onOpenDubbingSettings: () => void;
}

/** Stitch 14, reused for every API error. */
export function ErrorScreen(props: ErrorScreenProps) {
  const { tabId, input, error, onOpenSettings, onOpenDubbingSettings } = props;
  const { icon, title, hint, canRetry, opensDubbingSettings } = errorCopy(error.code);

  return (
    <Screen
      isCentered
      header={
        <BrandHeader status="Error // Halted" statusTone="error">
          <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
        </BrandHeader>
      }
      footer={
        <>
          {opensDubbingSettings && (
            <Button icon="tune" onClick={onOpenDubbingSettings}>
              Open dubbing settings
            </Button>
          )}
          {canRetry && (
            <Button
              icon="refresh"
              onClick={() => void sendToBackground({ type: 'job/start', tabId, input })}
            >
              Retry
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => void sendToBackground({ type: 'job/cancel', tabId })}
          >
            Back
          </Button>
        </>
      }
    >
      <Status icon={icon} tone="error" title={title} message={error.message} />
      {hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
      {error.completedSteps.length > 0 && (
        <p className="text-body-sm text-on-surface-variant">
          Saved so far: {error.completedSteps.join(', ')}. Retry continues from there.
        </p>
      )}
      <Badge tone="neutral">Error code: {error.code}</Badge>
    </Screen>
  );
}
