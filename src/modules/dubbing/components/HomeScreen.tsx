import { useState } from 'react';
import { useSettings } from '@/modules/settings';
import { formatTime } from '@/shared/lib/format';
import {
  DUBBING_LANGUAGES,
  isLanguageCode,
  LANGUAGES,
  TARGET_LANGUAGES,
  type LanguageCode,
} from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { Mode } from '@/shared/messaging/types';
import { Button, IconButton } from '@/shared/ui/Button';
import { SegmentedControl } from '@/shared/ui/controls';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Card, Loading, Screen } from '@/shared/ui/layout';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';
import type { ActiveTab } from '../hooks/useActiveTab';
import { useTranscriptCheck, type TranscriptCheck } from '../hooks/useTranscriptCheck';
import { MODE_OPTIONS } from './modes';
import { NoTranscriptScreen } from './StatusScreens';

const CHECK_TEXT: Record<Exclude<TranscriptCheck['status'], 'error'>, string> = {
  checking: 'Checking for an English transcript…',
  ready: 'English transcript detected · Ready',
  missing: 'No English transcript',
  skipped: 'The English transcript is fetched when you start',
};

interface HomeProps {
  tab: ActiveTab;
  onOpenSettings: () => void;
  onCompareModes: () => void;
}

/** Stitch 02. */
export function HomeScreen({ tab, onOpenSettings, onCompareModes }: HomeProps) {
  const { settings, update } = useSettings();
  const isYouTube = tab.video?.platform === 'youtube';
  const check = useTranscriptCheck(tab.url, isYouTube);
  const [isAskingConsent, setIsAskingConsent] = useState(false);

  if (!settings) return <Loading label="Loading" />;
  if (check.status === 'missing') return <NoTranscriptScreen onOpenSettings={onOpenSettings} />;

  const { mode, targetLanguage } = settings;
  const isDubUnavailable = mode !== 'captions' && !DUBBING_LANGUAGES.includes(targetLanguage);

  const start = () =>
    void sendToBackground({
      type: 'job/start',
      tabId: tab.id,
      input: { url: tab.url, title: tab.title, mode, targetLanguage },
    });

  const handleTranslate = () => {
    if (tab.video?.platform === 'udemy' && !settings.isUdemyNoticeAcknowledged) {
      setIsAskingConsent(true);
      return;
    }
    start();
  };

  if (isAskingConsent) {
    const answer = async (isAccepted: boolean) => {
      if (isAccepted) await update({ isUdemyNoticeAcknowledged: true });
      start();
      setIsAskingConsent(false);
    };
    return (
      <Screen
        isCentered
        header={<BrandHeader />}
        footer={
          <>
            <Button onClick={() => void answer(true)}>Allow and translate</Button>
            <Button variant="secondary" onClick={() => void answer(false)}>
              Continue without the token
            </Button>
          </>
        }
      >
        <UdemyNotice />
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <BrandHeader>
          <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
        </BrandHeader>
      }
      footer={
        <Button icon="autoAwesome" disabled={isDubUnavailable} onClick={handleTranslate}>
          Translate this video
        </Button>
      }
    >
      <Card className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Badge tone={isYouTube ? 'error' : 'primary'} icon="playCircle">
            {isYouTube ? 'YouTube' : 'Udemy'}
          </Badge>
          {tab.duration !== null && (
            <span className="text-body-sm text-on-surface-variant tabular-nums">
              {formatTime(tab.duration)}
            </span>
          )}
        </div>
        <h1 className="line-clamp-2 text-headline-md">{tab.title}</h1>
        <p className="text-body-sm text-on-surface-variant">
          {check.status === 'error' ? check.message : CHECK_TEXT[check.status]}
        </p>
      </Card>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-label-sm">
          <span>Translation mode</span>
          <button type="button" className="cursor-pointer text-primary" onClick={onCompareModes}>
            Compare modes
          </button>
        </div>
        <SegmentedControl<Mode>
          label="Translation mode"
          options={MODE_OPTIONS}
          value={mode}
          onChange={(value) => void update({ mode: value })}
        />
      </div>

      <LanguageSelect
        value={targetLanguage}
        onChange={(code) => void update({ targetLanguage: code })}
      />

      {isDubUnavailable && (
        <p role="alert" className="rounded-md bg-warning-container p-3 text-body-sm">
          Dubbing is only available in Arabic. Choose Captions or Arabic.
        </p>
      )}
      {!isDubUnavailable && mode !== 'captions' && settings.isOriginalLowered && (
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex cursor-pointer items-center justify-between rounded-md bg-primary-container px-3.5 py-2.5 text-body-sm text-on-primary-container"
        >
          Dubbing lowers original audio to {settings.originalVolume}%
          <Icon name="tune" className="size-4.5 text-primary" />
        </button>
      )}
    </Screen>
  );
}

interface LanguageSelectProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
}

function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-label-sm">Target language</span>
      <select
        value={value}
        onChange={(event) => {
          const code = event.target.value;
          if (isLanguageCode(code)) onChange(code);
        }}
        className="min-h-11 w-full rounded-md border border-outline-variant bg-surface px-3 text-body-md"
      >
        {TARGET_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGES[code].flag} {LANGUAGES[code].name} ({LANGUAGES[code].native})
          </option>
        ))}
      </select>
    </label>
  );
}
