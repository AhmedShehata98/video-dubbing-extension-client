import type { Job } from '@/shared/messaging/types';
import { Loading } from '@/shared/ui/layout';
import type { ActiveTab } from '../hooks/useActiveTab';
import { useJob } from '../hooks/useJob';
import { usePlayback } from '../hooks/usePlayback';
import { ActiveScreen, LostPlaybackScreen } from './ActiveScreen';
import { ErrorScreen } from './ErrorScreen';
import { HomeScreen } from './HomeScreen';
import { ProcessingScreen } from './ProcessingScreen';
import { ReadyScreen } from './ReadyScreen';

interface JobScreenProps {
  tab: ActiveTab;
  onOpenSettings: () => void;
  onOpenDubbingSettings: () => void;
  onCompareModes: () => void;
}

/** Shows the screen that matches the state of this tab's job. */
export function JobScreen(props: JobScreenProps) {
  const { tab, onOpenSettings, onOpenDubbingSettings, onCompareModes } = props;
  const job = useJob(tab.id);

  if (job === undefined) return <Loading label="Loading" />;
  if (job === null) {
    return <HomeScreen tab={tab} onOpenSettings={onOpenSettings} onCompareModes={onCompareModes} />;
  }
  if (job.status === 'processing') {
    return <ProcessingScreen tabId={tab.id} input={job.input} currentStep={job.currentStep} />;
  }
  if (job.status === 'error') {
    return (
      <ErrorScreen
        tabId={tab.id}
        input={job.input}
        error={job.error}
        onOpenSettings={onOpenSettings}
        onOpenDubbingSettings={onOpenDubbingSettings}
      />
    );
  }
  return <FinishedJob tabId={tab.id} job={job} onOpenSettings={onOpenSettings} />;
}

interface FinishedJobProps {
  tabId: number;
  job: Extract<Job, { status: 'success' }>;
  onOpenSettings: () => void;
}

function FinishedJob({ tabId, job, onOpenSettings }: FinishedJobProps) {
  const playback = usePlayback(tabId);

  if (playback === null) return <Loading label="Checking playback" />;
  if (playback === 'unavailable') return <LostPlaybackScreen tabId={tabId} />;
  if (!job.acknowledged) return <ReadyScreen tabId={tabId} job={job} />;
  return (
    <ActiveScreen tabId={tabId} job={job} playback={playback} onOpenSettings={onOpenSettings} />
  );
}
