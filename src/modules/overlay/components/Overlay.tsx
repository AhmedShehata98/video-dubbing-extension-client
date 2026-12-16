import { useState, useSyncExternalStore } from 'react';
import { updateSettings } from '@/modules/settings';
import { LANGUAGES } from '@/shared/lib/languages';
import { sendToBackground } from '@/shared/messaging/send';
import type { Controller } from '../services/controller';
import { CaptionCard } from './CaptionCard';
import { CaptionSkeleton, OverlayError } from './Notices';
import { PlayerChip } from './PlayerChip';

export function Overlay({ controller }: { controller: Controller }) {
  const state = useSyncExternalStore(controller.subscribe, controller.getState);
  const [isCaptionHidden, setIsCaptionHidden] = useState(false);
  const { phase, input, settings, error } = state;

  if (phase === 'idle' || !input || !settings) return null;

  const language = input.targetLanguage;
  const isDubbed = input.mode !== 'captions';
  const isCaptioned = input.mode !== 'dubbing';
  const title =
    input.mode === 'both'
      ? `Both · ${language.toUpperCase()} · ${settings.originalVolume}% original audio`
      : `${LANGUAGES[language].name} · Captions`;

  return (
    <div className="pointer-events-none absolute inset-0 z-100 font-sans">
      {phase === 'loading' && <CaptionSkeleton language={LANGUAGES[language].name} />}
      {phase === 'error' && error && (
        <OverlayError
          error={error}
          onRetry={() => void sendToBackground({ type: 'job/retry' })}
          onDismiss={controller.reset}
        />
      )}
      {phase === 'ready' && isDubbed && (
        <PlayerChip
          code={language}
          isDubbingOn={state.isDubbingOn}
          volume={settings.originalVolume}
          isCaptionHidden={isCaptioned && isCaptionHidden}
          onToggle={() => controller.setDubbingOn(!state.isDubbingOn)}
          onVolumeChange={(originalVolume) => void updateSettings({ originalVolume })}
          onShowCaptions={() => setIsCaptionHidden(false)}
        />
      )}
      {phase === 'ready' && isCaptioned && !isCaptionHidden && (
        <CaptionCard
          caption={state.caption}
          settings={settings}
          language={language}
          title={title}
          isPaused={state.isPaused}
          onTogglePause={() => controller.command(state.isPaused ? 'resume' : 'pause')}
          onClose={() => setIsCaptionHidden(true)}
        />
      )}
      {phase === 'ready' && state.isBlocked && (
        <p
          role="alert"
          className="absolute top-16 right-3 rounded-md bg-warning px-3 py-2 text-label-sm text-on-warning"
        >
          Click the page to start the dubbing
        </p>
      )}
    </div>
  );
}
