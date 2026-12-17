import { useSettings } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { BackHeader, Badge, Loading, Screen } from '@/shared/ui/layout';
import { VideoFrame } from '@/shared/ui/VideoFrame';
import { modeLabel, MODE_OPTIONS } from './modes';

/** Stitch 04. */
export function ModeScreen({ onDone }: { onDone: () => void }) {
  const { settings, update } = useSettings();
  if (!settings) return <Loading label="Loading" />;

  return (
    <Screen
      header={
        <BackHeader
          title="Choose mode"
          status={`Output // ${MODE_OPTIONS.length} modes`}
          onBack={onDone}
        />
      }
      footer={<Button onClick={onDone}>Use {modeLabel(settings.mode)}</Button>}
    >
      {MODE_OPTIONS.map(({ value, label, description }) => {
        const isSelected = settings.mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => void update({ mode: value })}
            className={cn(
              'flex cursor-pointer items-center gap-3 border-2 p-3.5 text-left',
              isSelected
                ? 'border-highlight bg-primary text-on-primary'
                : 'border-outline-variant bg-surface-low hover:border-highlight',
            )}
          >
            {/* Scaled down, so the miniature matches the preview on the home screen. */}
            <span aria-hidden="true" className="h-14 w-25 shrink-0 overflow-hidden">
              <span className="block w-75 origin-top-left scale-33">
                <VideoFrame
                  language={settings.targetLanguage}
                  hasCaptions={value !== 'dubbing'}
                  hasDubbing={value !== 'captions'}
                />
              </span>
            </span>
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="flex items-center gap-1.5 text-title-sm">
                {label}
                {value === 'both' && <Badge tone="success">Best</Badge>}
              </span>
              <span className="text-body-sm">{description}</span>
            </span>
            {isSelected ? (
              <Icon name="checkBox" className="size-5.5" />
            ) : (
              <span aria-hidden="true" className="size-4.5 shrink-0 border border-outline" />
            )}
          </button>
        );
      })}
    </Screen>
  );
}
