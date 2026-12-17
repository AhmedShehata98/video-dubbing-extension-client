import type { TtsModel } from '@/shared/api/types';
import { cn } from '@/shared/lib/cn';
import { formatSize } from '@/shared/lib/format';
import { LANGUAGES } from '@/shared/lib/languages';
import { Button } from '@/shared/ui/Button';
import { SpecLabel } from '@/shared/ui/SpecLabel';
import { useTtsModels } from '../hooks/useTtsModels';
import { pickVoice } from '../services/builtinModels';
import type { Settings } from '../services/store';
import { VoiceList } from './VoiceList';

interface BuiltinModelsProps {
  settings: Settings;
  change: (patch: Partial<Settings>) => void;
}

const isDownloaded = (model: TtsModel) => model.status === 'ready' || model.status === 'loaded';

/** Model choice and the chosen model's voices. Not part of the Stitch design. */
export function BuiltinModels({ settings, change }: BuiltinModelsProps) {
  const { state, retry, download, downloadError } = useTtsModels();

  if (state.status === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-2">
        <span className="sr-only">Loading models</span>
        <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
        <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col gap-2 border border-error bg-error-container p-3">
        <p className="text-body-sm text-on-error-container">{state.message}</p>
        <Button variant="secondary" icon="refresh" onClick={retry}>
          Retry
        </Button>
      </div>
    );
  }

  const active = state.models.find((model) => model.name === settings.builtinModel);
  const voices = active?.voices.map((voice) => voice.name) ?? [];
  return (
    <>
      <div className="flex flex-col gap-2">
        <SpecLabel>Built-in model</SpecLabel>
        <ul className="flex flex-col gap-2">
          {state.models.map((model) => (
            <ModelRow
              key={model.name}
              model={model}
              isSelected={model.name === settings.builtinModel}
              onSelect={() => change({ builtinModel: model.name })}
              onDownload={() => void download(model.name)}
            />
          ))}
        </ul>
        {downloadError && (
          <p role="alert" className="text-body-sm text-error">
            {downloadError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <SpecLabel>AI Voice ({LANGUAGES.ar.name})</SpecLabel>
        {active && isDownloaded(active) ? (
          <VoiceList
            key={active.name}
            model={active.name}
            voices={voices}
            selected={pickVoice(settings.builtinVoices[active.name], voices)}
            onSelect={(voice) =>
              change({ builtinVoices: { ...settings.builtinVoices, [active.name]: voice } })
            }
          />
        ) : (
          <p className="text-body-sm text-on-surface-variant">
            Download the model to choose a voice.
          </p>
        )}
      </div>
    </>
  );
}

interface ModelRowProps {
  model: TtsModel;
  isSelected: boolean;
  onSelect: () => void;
  onDownload: () => void;
}

function statusText(model: TtsModel): string {
  switch (model.status) {
    case 'ready':
    case 'loaded':
      return 'Ready';
    case 'downloading':
      return `Downloading ${Math.round((model.progress ?? 0) * 100)}%`;
    case 'not_downloaded':
      return 'Not downloaded';
    case 'unavailable':
      return 'Unavailable';
    case 'error':
      return 'Download failed';
  }
}

function ModelRow({ model, isSelected, onSelect, onDownload }: ModelRowProps) {
  const canDownload = model.status === 'not_downloaded' || model.status === 'error';
  const size = model.size_bytes ? formatSize(model.size_bytes) : null;
  const problem = model.unavailable_reason ?? model.error;
  return (
    <li
      className={cn(
        'flex flex-col gap-2 border p-3',
        isSelected
          ? 'border-highlight bg-primary-container text-on-primary-container'
          : 'border-outline-variant bg-surface-low',
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        disabled={!isDownloaded(model)}
        onClick={onSelect}
        className="flex w-full cursor-pointer items-center gap-2.5 text-left disabled:cursor-default"
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-4 shrink-0 items-center justify-center border',
            isSelected ? 'border-2 border-highlight bg-primary' : 'border-outline',
          )}
        >
          {isSelected && <span className="size-2 bg-on-primary" />}
        </span>
        <span className="flex-1 text-title-sm">{model.label}</span>
        <SpecLabel>{statusText(model)}</SpecLabel>
      </button>
      <p className="text-body-sm opacity-80">
        {[size, model.note, model.license].filter(Boolean).join(' · ')}
      </p>
      {model.status === 'downloading' && (
        <progress
          aria-label={`Downloading ${model.label}`}
          value={model.progress ?? 0}
          className="h-2 w-full accent-highlight"
        />
      )}
      {problem && <p className="text-body-sm break-words text-error">{problem}</p>}
      {canDownload && (
        <Button variant="secondary" icon="download" onClick={onDownload}>
          {model.status === 'error' ? 'Retry download' : 'Download'}
        </Button>
      )}
    </li>
  );
}
