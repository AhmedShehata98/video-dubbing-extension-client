import { formatTime } from '@/shared/lib/format';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground, sendToTab } from '@/shared/messaging/send';
import type { Job } from '@/shared/messaging/types';
import { Button } from '@/shared/ui/Button';
import { Badge, BrandHeader, Card, Screen, Status } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { DubExport } from './DubExport';
import { modeSummary } from './modes';

interface ReadyScreenProps {
  tabId: number;
  job: Extract<Job, { status: 'success' }>;
}

/** Stitch 17. "Save for later" is replaced by export, as the server has no save call. */
export function ReadyScreen({ tabId, job }: ReadyScreenProps) {
  const { input, voice, duration, steps } = job;
  const language = LANGUAGES[input.targetLanguage].name;
  const isDubbed = input.mode !== 'captions';
  const reused = steps.filter((step) => step.status === 'cached').length;
  const length = duration ? ` (${formatTime(duration)})` : '';

  const watch = async () => {
    await sendToTab(tabId, { type: 'overlay/command', command: 'start' }).catch(() => undefined);
    await sendToBackground({ type: 'job/acknowledge', tabId });
  };
  const regenerate = () =>
    void sendToBackground({ type: 'job/start', tabId, input: { ...input, refresh: true } });

  return (
    <Screen
      isCentered
      header={
        <BrandHeader status="Build // Complete" statusTone="success">
          <Badge tone="success">Ready</Badge>
        </BrandHeader>
      }
      footer={
        <>
          <Button icon="playArrow" onClick={() => void watch()}>
            Start watching
          </Button>
          <Button variant="secondary" icon="refresh" onClick={regenerate}>
            Regenerate
          </Button>
        </>
      }
    >
      <Status
        icon="checkCircle"
        tone="success"
        title={`${isDubbed ? 'Dubbing' : 'Captions'} ready for this video`}
        message={`${language} ${isDubbed ? 'voice-over' : 'captions'}${length} ready to play.`}
      />
      <Card className="flex items-center justify-between text-left">
        <span className="text-body-sm text-on-surface-variant">
          {voice ? `${language}, voice ${voice}` : `${language} ${modeSummary(input.mode)}`}
        </span>
        <SpecLabel className="text-secondary">
          {reused ? `${reused} saved step(s) reused` : '100% complete'}
        </SpecLabel>
      </Card>
      {isDubbed && <DubExport tabId={tabId} title={input.title} />}
    </Screen>
  );
}
