import { useSettings } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { LANGUAGES, TARGET_LANGUAGES } from '@/shared/lib/languages';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { BrandHeader, Card, Loading, Screen } from '@/shared/ui/layout';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';

/** Stitch 01. */
export function OnboardingScreen() {
  const { settings, update } = useSettings();
  if (!settings) return <Loading label="Loading" />;

  const finish = () => void update({ isOnboarded: true, isUdemyNoticeAcknowledged: true });

  return (
    <Screen
      header={<BrandHeader />}
      footer={
        <Button onClick={finish}>
          Got it, get started
          <Icon name="arrowForward" className="size-4.5" />
        </Button>
      }
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-headline-lg">Learn any course in your language</h1>
        <p className="text-body-md text-on-surface-variant">
          Watch YouTube and Udemy lectures with translated captions, AI dubbing, or both together.
        </p>
      </div>
      <fieldset>
        <legend className="mb-2 text-label-sm">Choose your learning language</legend>
        <div className="grid grid-cols-2 gap-2">
          {TARGET_LANGUAGES.map((code) => {
            const isSelected = settings.targetLanguage === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={isSelected}
                onClick={() => void update({ targetLanguage: code })}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center justify-between rounded-md border px-3 text-label-sm',
                  isSelected
                    ? 'border-2 border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface',
                )}
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden="true">{LANGUAGES[code].flag}</span>
                  {LANGUAGES[code].name}
                </span>
                {isSelected && <Icon name="checkCircle" className="size-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Card className="flex items-center gap-2.5">
        <Icon name="subtitles" className="size-4.5 text-primary" />
        <p className="text-body-sm text-on-surface-variant">
          <strong className="text-on-surface">Captions</strong> overlay subtitles ·{' '}
          <strong className="text-on-surface">Dubbing</strong> adds voice-over (Arabic) ·{' '}
          <strong className="text-on-surface">Both</strong> syncs them.
        </p>
      </Card>
      <UdemyNotice />
    </Screen>
  );
}
