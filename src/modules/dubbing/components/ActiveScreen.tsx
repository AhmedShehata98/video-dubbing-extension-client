import { useState } from 'react';
import { useSettings } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { formatTime } from '@/shared/lib/format';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground, sendToTab } from '@/shared/messaging/send';
import type { Job, PlaybackStatus, PlayerCommand } from '@/shared/messaging/types';
import { Button, IconButton } from '@/shared/ui/Button';
import { Slider } from '@/shared/ui/controls';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Card, Loading, Screen, Status } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { DubExport } from './DubExport';
import { modeSummary } from './modes';

const DRIFT_LIMIT_SECONDS = 1.5;

interface ActiveScreenProps {
  tabId: number;
  job: Extract<Job, { status: 'success' }>;
  playback: PlaybackStatus;
  onOpenSettings: () => void;
}

/** Stitch 10, 11, 12 and 16. */
export function ActiveScreen({ tabId, job, playback, onOpenSettings }: ActiveScreenProps) {
  const { settings, update } = useSettings();
  const [isExporting, setIsExporting] = useState(false);
  if (!settings) return <Loading label="Loading" />;

  const { input, voice } = job;
  const language = LANGUAGES[input.targetLanguage].name;
  const isDubbed = input.mode !== 'captions';
  const isOutOfSync = Math.abs(playback.drift) > DRIFT_LIMIT_SECONDS;
  const isPaused = playback.state === 'paused';
  const command = (value: PlayerCommand) =>
    void sendToTab(tabId, { type: 'overlay/command', command: value }).catch(() => undefined);

  return (
    <Screen
      header={
        <BrandHeader
          status={isOutOfSync ? 'Sync // Drift' : `${isDubbed ? 'Audio' : 'Captions'} // Live`}
          statusTone={isOutOfSync ? 'warning' : 'success'}
        >
          <span className="flex items-center gap-1">
            {isOutOfSync ? (
              <Badge tone="warning" icon="warning">
                Drift {Math.abs(playback.drift).toFixed(1)}s
              </Badge>
            ) : (
              <Badge tone={isPaused ? 'neutral' : 'success'}>
                {isPaused ? 'Paused' : 'In sync'}
              </Badge>
            )}
            <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
          </span>
        </BrandHeader>
      }
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            icon={isPaused ? 'playArrow' : 'pause'}
            onClick={() => command(isPaused ? 'resume' : 'pause')}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          <Button
            variant="danger"
            icon="stop"
            onClick={() => void sendToBackground({ type: 'job/cancel', tabId })}
          >
            Stop
          </Button>
        </div>
      }
    >
      {playback.state === 'blocked' && (
        <p
          role="alert"
          className="border border-warning-border bg-warning-container p-3.5 text-body-sm text-on-warning-container"
        >
          The browser blocked the audio. Click anywhere on the video page to start the dubbing.
        </p>
      )}
      {isOutOfSync && (
        <div
          role="alert"
          className="flex flex-col gap-3 border border-warning-border bg-warning-container p-4"
        >
          <div className="flex items-start gap-2.5 text-on-warning-container">
            <Icon name="syncProblem" />
            <div>
              <h1 className="text-title-sm">Dubbing is out of sync</h1>
              <p className="text-body-sm">
                Resync to align the {language} voice-over with the current timestamp.
              </p>
            </div>
          </div>
          <Button variant="warning" icon="sync" onClick={() => command('resync')}>
            Resync
          </Button>
        </div>
      )}
      <div className="flex items-center justify-between gap-3 border border-secondary bg-secondary-container p-3.5 text-on-secondary-container">
        <span className="flex items-center gap-2.5 text-title-sm">
          <Icon name={isDubbed ? 'recordVoice' : 'subtitles'} className="size-5 text-secondary" />
          {language} {modeSummary(input.mode)}
        </span>
        {voice && <SpecLabel className="text-secondary">Voice {voice}</SpecLabel>}
      </div>
      <Card>
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt>
              <SpecLabel>Video time</SpecLabel>
            </dt>
            <dd className="font-mono text-headline-lg tabular-nums">
              {formatTime(playback.videoTime)}
            </dd>
          </div>
          {playback.dubTime !== null && (
            <div>
              <dt>
                <SpecLabel>Dubbing time</SpecLabel>
              </dt>
              <dd
                className={cn(
                  'font-mono text-headline-lg tabular-nums',
                  isOutOfSync && 'text-on-warning-container',
                )}
              >
                {formatTime(playback.dubTime)}
              </dd>
            </div>
          )}
        </dl>
      </Card>
      {isDubbed && (
        <Card className="flex flex-col gap-3">
          <Slider
            label="Dubbed voice volume"
            value={settings.dubVolume}
            min={0}
            max={100}
            unit="%"
            onChange={(dubVolume) => void update({ dubVolume })}
          />
          <Slider
            label="Original audio volume"
            value={settings.originalVolume}
            min={0}
            max={100}
            unit="%"
            onChange={(originalVolume) => void update({ originalVolume })}
          />
        </Card>
      )}
      {isDubbed &&
        (isExporting ? (
          <DubExport tabId={tabId} title={input.title} />
        ) : (
          <Button variant="ghost" icon="download" onClick={() => setIsExporting(true)}>
            Preview and download
          </Button>
        ))}
    </Screen>
  );
}

/** The job succeeded earlier, but the page no longer holds its result. */
export function LostPlaybackScreen({ tabId }: { tabId: number }) {
  return (
    <Screen
      isCentered
      header={<BrandHeader status="Page // Reloaded" />}
      footer={
        <Button onClick={() => void sendToBackground({ type: 'job/cancel', tabId })}>
          Translate again
        </Button>
      }
    >
      <Status
        icon="refresh"
        tone="neutral"
        title="The page was reloaded"
        message="Translate again to restore it. Saved steps are reused, so it is quick."
      />
    </Screen>
  );
}
