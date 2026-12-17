import { useSettings } from '@/modules/settings';
import { cn } from '@/shared/lib/cn';
import { LANGUAGES, TARGET_LANGUAGES } from '@/shared/lib/languages';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Loading, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';

/** Stitch 01. */
export function OnboardingScreen() {
  const { settings, update } = useSettings();
  if (!settings) return <Loading label="Loading" />;

  const finish = () => void update({ isOnboarded: true, isUdemyNoticeAcknowledged: true });

  return (
    <Screen
      header={
        <BrandHeader status="YouTube · Udemy">
          <Badge tone="success">Welcome</Badge>
        </BrandHeader>
      }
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
        <legend className="mb-1.5">
          <SpecLabel>Choose your learning language</SpecLabel>
        </legend>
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
                  'flex min-h-11 cursor-pointer items-center justify-between gap-2 border px-3 text-left',
                  isSelected
                    ? 'border-highlight bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-low hover:border-highlight',
                )}
              >
                <span className="flex flex-col">
                  <span className="text-label-sm">{LANGUAGES[code].name}</span>
                  <span lang={code} className="text-spec opacity-80">
                    {LANGUAGES[code].native}
                  </span>
                </span>
                {isSelected && <Icon name="checkBox" className="size-4.5" />}
              </button>
            );
          })}
        </div>
      </fieldset>
      <UdemyNotice />
    </Screen>
  );
}
