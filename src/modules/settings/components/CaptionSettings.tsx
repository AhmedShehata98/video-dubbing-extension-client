import { SegmentedControl, Slider, Toggle } from '@/shared/ui/controls';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';
import { VideoFrame } from '@/shared/ui/VideoFrame';
import type { Settings } from '../services/store';

const POSITIONS = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'draggable', label: 'Draggable' },
] as const;

const STEP_BUTTON =
  'size-11 cursor-pointer border border-outline-variant bg-surface-mid text-headline-md hover:border-highlight';

interface CaptionSettingsProps {
  settings: Settings;
  change: (patch: Partial<Settings>) => void;
}

/** Stitch 05. */
export function CaptionSettings({ settings, change }: CaptionSettingsProps) {
  return (
    <>
      <VideoFrame
        language={settings.targetLanguage}
        hasCaptions
        hasDubbing={false}
        captionStyle={settings}
      />
      <Slider
        label="Font size"
        value={settings.fontSize}
        min={14}
        max={28}
        unit=" px"
        onChange={(fontSize) => change({ fontSize })}
      />
      <div className="flex flex-col gap-1.5">
        <SpecLabel>Overlay position</SpecLabel>
        <SegmentedControl
          label="Overlay position"
          options={POSITIONS}
          value={settings.position}
          onChange={(position) => change({ position })}
        />
      </div>
      <Slider
        label="Background opacity"
        value={settings.backgroundOpacity}
        min={25}
        max={100}
        unit="%"
        onChange={(backgroundOpacity) => change({ backgroundOpacity })}
      />
      <Toggle
        label="Show original line"
        isOn={settings.isOriginalLineShown}
        onChange={(isOriginalLineShown) => change({ isOriginalLineShown })}
      />
      <div className="flex min-h-11 items-center justify-between gap-4">
        <span className="text-body-md">Max lines</span>
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease max lines"
            className={STEP_BUTTON}
            onClick={() => change({ maxLines: Math.max(1, settings.maxLines - 1) })}
          >
            −
          </button>
          <span className="w-6 text-center font-mono text-title-sm tabular-nums">
            {settings.maxLines}
          </span>
          <button
            type="button"
            aria-label="Increase max lines"
            className={STEP_BUTTON}
            onClick={() => change({ maxLines: Math.min(4, settings.maxLines + 1) })}
          >
            +
          </button>
        </div>
      </div>
      <UdemyNotice />
    </>
  );
}
