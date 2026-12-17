import { fetchPipelineStep } from '@/shared/api/client';
import type { PipelineStep } from '@/shared/api/types';

const POLL_MS = 1_000;

/** Reports each step the server moves to, until the signal aborts. */
export async function watchSteps(
  jobId: string,
  signal: AbortSignal,
  onStep: (step: PipelineStep) => Promise<void>,
): Promise<void> {
  let reported: PipelineStep | null = null;
  while (!signal.aborted) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    // Progress is cosmetic: a failed poll must not fail the job, so try again.
    const step = await fetchPipelineStep(jobId, signal).catch(() => null);
    if (signal.aborted || !step || step === reported) continue;
    reported = step;
    await onStep(step);
  }
}
