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
      header={<BackHeader title="Choose translation mode" onBack={onDone} />}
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
              'flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-left',
              isSelected
                ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                : 'border-2 border-outline-variant bg-surface hover:border-primary',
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
                {value === 'both' && <Badge tone="neutral">Best</Badge>}
              </span>
              <span className="text-body-sm">{description}</span>
            </span>
            <Icon
              name={isSelected ? 'checkCircle' : 'radioUnchecked'}
              className={cn('size-5.5', isSelected ? 'text-accent' : 'text-outline')}
            />
          </button>
        );
      })}
    </Screen>
  );
}
