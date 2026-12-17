import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { TextField } from '@/shared/ui/controls';
import { useLocalTtsTest } from '../hooks/useLocalTtsTest';
import { normalizeLocalTts, validateLocalTts, type LocalTtsErrors } from '../services/localTts';
import type { LocalTts, Settings } from '../services/store';

interface LocalTtsFormProps {
  settings: Settings;
  change: (patch: Partial<Settings>) => void;
}

/** URL, voice and model of a TTS server on this computer. Not part of the Stitch design. */
export function LocalTtsForm({ settings, change }: LocalTtsFormProps) {
  // A draft, so a half-filled form never becomes the dubbing model.
  const [draft, setDraft] = useState<LocalTts>(settings.localTts);
  const [errors, setErrors] = useState<LocalTtsErrors>({});
  const test = useLocalTtsTest();

  const normalized = normalizeLocalTts(draft);
  const isActive = settings.ttsSource === 'local';
  const stored = settings.localTts;
  const isSaved =
    isActive &&
    normalized.baseUrl === stored.baseUrl &&
    normalized.voice === stored.voice &&
    normalized.model === stored.model;

  const edit = (patch: Partial<LocalTts>) => {
    setDraft((value) => ({ ...value, ...patch }));
    setErrors({});
  };

  /** Returns the normalized config, or null after showing the errors. */
  const validated = (): LocalTts | null => {
    const found = validateLocalTts(draft);
    setErrors(found);
    return Object.keys(found).length ? null : normalized;
  };

  const save = () => {
    const config = validated();
    if (!config) return;
    setDraft(config);
    change({ ttsSource: 'local', localTts: config });
  };

  const toggleTest = () => {
    if (test.state.status === 'loading' || test.state.status === 'playing') return test.cancel();
    const config = validated();
    if (config) void test.play(config);
  };

  const isTesting = test.state.status === 'loading' || test.state.status === 'playing';
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-sm text-on-surface-variant">
        A TTS server on this computer with an OpenAI-compatible speech API. Its voice must speak
        Arabic.
      </p>
      <TextField
        label="Server URL"
        value={draft.baseUrl}
        placeholder="http://localhost:8880"
        error={errors.baseUrl}
        onChange={(baseUrl) => edit({ baseUrl })}
      />
      <TextField
        label="Voice ID"
        value={draft.voice}
        placeholder="e.g. af_bella"
        error={errors.voice}
        onChange={(voice) => edit({ voice })}
      />
      <TextField
        label="Model (optional)"
        value={draft.model}
        placeholder="tts-1"
        hint="Sent as the model name. Leave empty for tts-1."
        onChange={(model) => edit({ model })}
      />
      {test.state.status === 'error' && (
        <p role="alert" className="text-body-sm text-error">
          {test.state.message}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          icon={isTesting ? 'stop' : 'playArrow'}
          className={test.state.status === 'loading' ? 'animate-pulse' : undefined}
          onClick={toggleTest}
        >
          {isTesting ? 'Stop' : 'Test voice'}
        </Button>
        <Button icon={isSaved ? 'check' : undefined} disabled={isSaved} onClick={save}>
          {isSaved ? 'Saved' : 'Save'}
        </Button>
      </div>
      <p role="status" className="text-body-sm text-on-surface-variant">
        {isActive
          ? `Dubbing uses voice ${settings.localTts.voice} at ${settings.localTts.baseUrl}.`
          : 'Save to dub with this server. Until then the built-in model is used.'}
      </p>
    </div>
  );
}
