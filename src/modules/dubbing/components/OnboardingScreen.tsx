import { useState } from 'react';
import { TINY_MODEL, initialModel, useSettings } from '@/modules/settings';
import { downloadTtsModel } from '@/shared/api/client';
import { cn } from '@/shared/lib/cn';
import { DUBBING_LANGUAGES, LANGUAGES, TARGET_LANGUAGES } from '@/shared/lib/languages';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Badge, BrandHeader, Loading, Screen } from '@/shared/ui/layout';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { UdemyNotice } from '@/shared/ui/UdemyNotice';
import { ModelChoice } from './ModelChoice';

/** Stitch 01. */
export function OnboardingScreen() {
  const { settings, update } = useSettings();
  const [chosen, setChosen] = useState<string[]>([TINY_MODEL]);
  if (!settings) return <Loading label="Loading" />;
  const canDub = DUBBING_LANGUAGES.includes(settings.targetLanguage);

  const finish = () => {
    // Other languages have no dubbing, so nothing is downloaded for them.
    const models = canDub ? chosen : [];
    for (const name of models) {
      // Settings shows what is still missing and offers it again.
      downloadTtsModel(name).catch((error: unknown) => console.warn(error));
    }
    void update({
      builtinModel: initialModel(models),
      isOnboarded: true,
      isUdemyNoticeAcknowledged: true,
    });
  };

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
      {canDub && <ModelChoice chosen={chosen} onChange={setChosen} />}
      <UdemyNotice />
    </Screen>
  );
}
