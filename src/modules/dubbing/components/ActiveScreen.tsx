import { useState } from 'react';
import { useSettings } from '@/modules/settings';
import { formatTime } from '@/shared/lib/format';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground, sendToTab } from '@/shared/messaging/send';
import type { Job, PlaybackStatus, PlayerCommand } from '@/shared/messaging/types';
import { Button, IconButton } from '@/shared/ui/Button';
import { Slider } from '@/shared/ui/controls';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Card, Loading, Screen, Status } from '@/shared/ui/layout';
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
        <BrandHeader>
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
          className="rounded-md bg-warning-container p-3.5 text-body-sm text-on-warning-container"
        >
          The browser blocked the audio. Click anywhere on the video page to start the dubbing.
        </p>
      )}
      {isOutOfSync && (
        <div role="alert" className="flex flex-col gap-3 rounded-md bg-warning-container p-4">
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
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5 text-title-sm">
            <Icon name={isDubbed ? 'recordVoice' : 'subtitles'} className="size-5 text-secondary" />
            {language} {modeSummary(input.mode)}
          </span>
          {voice && <span className="text-label-sm text-on-surface-variant">Voice {voice}</span>}
        </div>
        <dl className="grid grid-cols-2 gap-3 border-t border-outline-variant pt-3">
          <div>
            <dt className="text-body-sm text-on-surface-variant">Video time</dt>
            <dd className="text-headline-lg tabular-nums">{formatTime(playback.videoTime)}</dd>
          </div>
          {playback.dubTime !== null && (
            <div>
              <dt className="text-body-sm text-on-surface-variant">Dubbing time</dt>
              <dd className="text-headline-lg tabular-nums">{formatTime(playback.dubTime)}</dd>
            </div>
          )}
        </dl>
      </Card>
      {isDubbed && (
        <Card>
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
      header={<BrandHeader />}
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
