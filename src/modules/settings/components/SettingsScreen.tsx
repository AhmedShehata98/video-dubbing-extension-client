import { useState } from 'react';
import { LANGUAGES } from '@/shared/lib/languages';
import { SegmentedControl, Slider, Toggle } from '@/shared/ui/controls';
import { BackHeader, Loading, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { useSettings } from '../hooks/useSettings';
import type { Settings, TtsSource } from '../services/store';
import { CaptionSettings } from './CaptionSettings';
import { LocalTtsForm } from './LocalTtsForm';
import { VoiceList } from './VoiceList';

const TABS = [
  { value: 'captions', label: 'Captions' },
  { value: 'dubbing', label: 'Dubbing' },
] as const;

const SOURCES = [
  { value: 'builtin', label: 'Built-in' },
  { value: 'local', label: 'Local server' },
] as const;

/** Stitch 05 and 06. */
export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, update } = useSettings();
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('captions');
  // Shown before it is saved; the stored source changes only on Save.
  const [shownSource, setShownSource] = useState<TtsSource | null>(null);

  if (!settings) return <Loading label="Loading settings" />;
  const change = (patch: Partial<Settings>) => void update(patch);
  const source = shownSource ?? settings.ttsSource;

  const selectSource = (value: TtsSource) => {
    setShownSource(value);
    // Built-in needs no setup, so choosing it takes effect at once.
    if (value === 'builtin') change({ ttsSource: 'builtin' });
  };

  return (
    <Screen
      header={
        <BackHeader title="Settings" status={`Config // ${tab}`} onBack={onBack}>
          <SegmentedControl label="Settings section" options={TABS} value={tab} onChange={setTab} />
        </BackHeader>
      }
    >
      {tab === 'captions' ? (
        <CaptionSettings settings={settings} change={change} />
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <SpecLabel>Dubbing model</SpecLabel>
            <SegmentedControl
              label="Dubbing model"
              options={SOURCES}
              value={source}
              onChange={selectSource}
            />
          </div>
          {source === 'builtin' ? (
            <div className="flex flex-col gap-2">
              <SpecLabel>AI Voice ({LANGUAGES.ar.name})</SpecLabel>
              <VoiceList selected={settings.voice} onSelect={(voice) => change({ voice })} />
            </div>
          ) : (
            <LocalTtsForm settings={settings} change={change} />
          )}
          <Slider
            label="Dubbed voice volume"
            value={settings.dubVolume}
            min={0}
            max={100}
            unit="%"
            onChange={(dubVolume) => change({ dubVolume })}
          />
          <Slider
            label="Original audio volume"
            value={settings.originalVolume}
            min={0}
            max={100}
            unit="%"
            onChange={(originalVolume) => change({ originalVolume })}
          />
          <Toggle
            label="Lower original audio"
            isOn={settings.isOriginalLowered}
            onChange={(isOriginalLowered) => change({ isOriginalLowered })}
          />
        </>
      )}
    </Screen>
  );
}
