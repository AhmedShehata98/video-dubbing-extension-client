import type { ApiErrorInfo, PipelineStep } from './types';

export class ApiError extends Error {
  constructor(readonly info: ApiErrorInfo) {
    super(info.message);
    this.name = 'ApiError';
  }
}

const STEPS: readonly string[] = ['transcript', 'translation', 'tts'];

function isStep(value: unknown): value is PipelineStep {
  return typeof value === 'string' && STEPS.includes(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** FastAPI sends `detail` as {code, message} from our routes, or a list for 422. */
export function parseErrorBody(status: number, body: unknown): ApiErrorInfo {
  const detail = isRecord(body) ? body.detail : undefined;
  const fallback = {
    code: `http_${status}`,
    message: `The server returned status ${status}.`,
    status,
    completedSteps: [],
  };

  if (Array.isArray(detail)) {
    const messages = detail.flatMap((item) =>
      isRecord(item) && typeof item.msg === 'string' ? [item.msg] : [],
    );
    return {
      ...fallback,
      code: 'invalid_request',
      message: messages.join('; ') || fallback.message,
    };
  }

  if (!isRecord(detail)) return fallback;

  return {
    status,
    code: typeof detail.code === 'string' ? detail.code : fallback.code,
    message: typeof detail.message === 'string' ? detail.message : fallback.message,
    failedStep: isStep(detail.failed_step) ? detail.failed_step : undefined,
    completedSteps: Array.isArray(detail.completed_steps)
      ? detail.completed_steps.filter(isStep)
      : [],
  };
}

export function toErrorInfo(error: unknown): ApiErrorInfo {
  if (error instanceof ApiError) return error.info;
  const message = error instanceof Error ? error.message : String(error);
  return { code: 'unexpected_error', message, status: null, completedSteps: [] };
}
