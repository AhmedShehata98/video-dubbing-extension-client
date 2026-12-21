import { useState, useSyncExternalStore } from 'react';
import { updateSettings } from '@/modules/settings';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { Controller, OverlayState } from '../services/controller';
import { CaptionCard } from './CaptionCard';
import { CaptionSkeleton, OverlayError } from './Notices';
import { PlayerChip } from './PlayerChip';

export function Overlay({ controller }: { controller: Controller }) {
  const state = useSyncExternalStore(controller.subscribe, controller.getState);
  const { phase, input, settings, error } = state;

  if (phase === 'idle' || !input || !settings) return null;

  const language = input.targetLanguage;

  return (
    <div className="pointer-events-none absolute inset-0 z-100 font-sans scheme-dark">
      {phase === 'loading' && <CaptionSkeleton language={LANGUAGES[language].name} />}
      {phase === 'error' && error && (
        <OverlayError
          error={error}
          onRetry={() => void sendToBackground({ type: 'job/retry' })}
          onDismiss={controller.reset}
        />
      )}
      {phase === 'ready' && <ReadyLayer controller={controller} state={state} />}
    </div>
  );
}

interface ReadyLayerProps {
  controller: Controller;
  state: OverlayState;
}

/** Mounted per result, so closed captions come back for the next job. */
function ReadyLayer({ controller, state }: ReadyLayerProps) {
  const [isCaptionHidden, setIsCaptionHidden] = useState(false);
  const { input, settings } = state;
  if (!input || !settings) return null;

  const language = input.targetLanguage;
  const isDubbed = input.mode !== 'captions';
  const isCaptioned = input.mode !== 'dubbing';
  const title =
    input.mode === 'both'
      ? `${LANGUAGES[language].name} captions and dubbing`
      : `${LANGUAGES[language].name} captions`;

  return (
    <>
      {isDubbed && (
        <PlayerChip
          code={language}
          isDubbingOn={state.isDubbingOn}
          dubVolume={settings.dubVolume}
          originalVolume={settings.isOriginalLowered ? settings.originalVolume : null}
          isCaptionHidden={isCaptioned && isCaptionHidden}
          onToggle={() => controller.setDubbingOn(!state.isDubbingOn)}
          onDubVolumeChange={(dubVolume) => void updateSettings({ dubVolume })}
          onOriginalVolumeChange={(originalVolume) => void updateSettings({ originalVolume })}
          onShowCaptions={() => setIsCaptionHidden(false)}
        />
      )}
      {!isDubbed && isCaptionHidden && (
        <button
          type="button"
          onClick={() => setIsCaptionHidden(false)}
          className="pointer-events-auto absolute top-3 right-3 cursor-pointer border border-highlight/70 bg-scrim/80 px-3 py-1.5 font-mono text-spec text-on-primary uppercase"
        >
          Show captions
        </button>
      )}
      {isCaptioned && !isCaptionHidden && (
        <CaptionCard
          caption={state.caption}
          settings={settings}
          language={language}
          sourceLanguage={input.sourceLanguage}
          title={title}
          isPaused={state.isPaused}
          onTogglePause={() => controller.command(state.isPaused ? 'resume' : 'pause')}
          onClose={() => setIsCaptionHidden(true)}
        />
      )}
      {state.isBlocked && (
        <p
          role="alert"
          className="absolute top-16 right-3 border border-warning-border bg-warning-container px-3 py-2 text-label-sm text-on-warning-container"
        >
          Click the page to start the dubbing
        </p>
      )}
    </>
  );
}
