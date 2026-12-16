import { IconButton } from '@/shared/ui/Button';
import { BrandHeader, Screen, Status } from '@/shared/ui/layout';

function SettingsHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <BrandHeader>
      <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
    </BrandHeader>
  );
}

/** Stitch 03. */
export function UnsupportedScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <Screen isCentered header={<SettingsHeader onOpenSettings={onOpenSettings} />}>
      <Status
        icon="movie"
        tone="neutral"
        title="Open a video to start"
        message="Video Localization works on YouTube videos and Udemy lectures."
      />
    </Screen>
  );
}

/** Stitch 13. The server has no speech recognition, so that action is not offered. */
export function NoTranscriptScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <Screen isCentered header={<SettingsHeader onOpenSettings={onOpenSettings} />}>
      <Status
        icon="subtitlesOff"
        tone="warning"
        title="This video has no English captions"
        message="Choose a video with English captions to translate it."
      />
    </Screen>
  );
}
