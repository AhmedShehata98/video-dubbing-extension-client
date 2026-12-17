import { useState } from 'react';
import { LANGUAGES } from '@/shared/lib/languages';
import { SegmentedControl, Slider, Toggle } from '@/shared/ui/controls';
import { BackHeader, Loading, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { useSettings } from '../hooks/useSettings';
import type { Settings } from '../services/store';
import { CaptionSettings } from './CaptionSettings';
import { VoiceList } from './VoiceList';

const TABS = [
  { value: 'captions', label: 'Captions' },
  { value: 'dubbing', label: 'Dubbing' },
] as const;

/** Stitch 05 and 06. */
export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, update } = useSettings();
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('captions');

  if (!settings) return <Loading label="Loading settings" />;
  const change = (patch: Partial<Settings>) => void update(patch);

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
          <div className="flex flex-col gap-2">
            <SpecLabel>AI Voice ({LANGUAGES.ar.name})</SpecLabel>
            <VoiceList selected={settings.voice} onSelect={(voice) => change({ voice })} />
          </div>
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
