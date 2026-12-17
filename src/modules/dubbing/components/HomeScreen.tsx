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
import { Badge, BrandHeader, Card, Loading, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';
import { VideoFrame } from '@/shared/ui/VideoFrame';
import type { ActiveTab } from '../hooks/useActiveTab';
import { useTranscriptCheck, type TranscriptCheck } from '../hooks/useTranscriptCheck';
import { MODE_OPTIONS } from './modes';
import { NoTranscriptScreen } from './StatusScreens';

const CHECK_TEXT: Record<Exclude<TranscriptCheck['status'], 'error'>, string> = {
  checking: 'Checking for an English transcript…',
  ready: 'English transcript found',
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
        header={<BrandHeader status="Udemy // Token notice" />}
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
        <BrandHeader status="Ready // Idle">
          <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
        </BrandHeader>
      }
      footer={
        <Button icon="autoAwesome" disabled={isDubUnavailable} onClick={handleTranslate}>
          Translate this video
        </Button>
      }
    >
      <VideoFrame
        language={targetLanguage}
        hasCaptions={mode !== 'dubbing'}
        hasDubbing={mode !== 'captions' && !isDubUnavailable}
        className="aspect-7/2"
      />

      <Card className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Badge tone={isYouTube ? 'error' : 'primary'}>{isYouTube ? 'YouTube' : 'Udemy'}</Badge>
          {tab.duration !== null && (
            <span className="font-mono text-label-sm text-accent tabular-nums">
              {formatTime(tab.duration)}
            </span>
          )}
        </div>
        <h1 className="line-clamp-2 text-headline-md">{tab.title}</h1>
        <p>
          <SpecLabel className="text-secondary">
            {check.status === 'error' ? check.message : CHECK_TEXT[check.status]}
          </SpecLabel>
        </p>
      </Card>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <SpecLabel>Translation mode</SpecLabel>
          <button type="button" className="cursor-pointer" onClick={onCompareModes}>
            <SpecLabel className="text-accent">Compare modes</SpecLabel>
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
        <p
          role="alert"
          className="border border-warning-border bg-warning-container p-3 text-body-sm text-on-warning-container"
        >
          Dubbing is only available in Arabic. Choose Captions or Arabic.
        </p>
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
      <SpecLabel>Target language</SpecLabel>
      <select
        value={value}
        onChange={(event) => {
          const code = event.target.value;
          if (isLanguageCode(code)) onChange(code);
        }}
        className="min-h-11 w-full border border-outline bg-surface-low px-3 text-body-md"
      >
        {TARGET_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGES[code].name} ({LANGUAGES[code].native})
          </option>
        ))}
      </select>
    </label>
  );
}
