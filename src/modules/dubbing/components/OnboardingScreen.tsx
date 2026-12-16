import { useSettings } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { LANGUAGES, TARGET_LANGUAGES } from '@/shared/lib/languages';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { BrandHeader, Loading, Screen } from '@/shared/ui/layout';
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
          Watch YouTube and Udemy lectures with translated captions. Arabic also has AI dubbing.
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
                  'flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-md border-2 px-3',
                  isSelected
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface',
                )}
              >
                <span lang={code} className="text-title-sm">
                  {LANGUAGES[code].native}
                </span>
                <span className="text-label-sm opacity-75">{LANGUAGES[code].name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <UdemyNotice />
    </Screen>
  );
}
