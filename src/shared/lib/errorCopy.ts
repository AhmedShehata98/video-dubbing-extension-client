export interface ErrorCopy {
  icon: 'subtitlesOff' | 'cloudOff' | 'graphicEq' | 'warning';
  title: string;
  hint?: string;
  canRetry: boolean;
  /** The fix is in the dubbing settings. */
  opensDubbingSettings?: boolean;
}

/** Shared by the popup error screen and the on-page error card. */
export function errorCopy(code: string): ErrorCopy {
  switch (code) {
    case 'transcript_failed':
      return { icon: 'subtitlesOff', title: 'No transcript found', canRetry: true };
    case 'translation_failed':
      return { icon: 'cloudOff', title: 'Translation failed', canRetry: true };
    case 'tts_failed':
      return {
        icon: 'graphicEq',
        title: 'Dubbing failed',
        hint: 'With a local TTS server, check that it is running and knows the voice ID.',
        canRetry: true,
      };
    case 'model_not_ready':
      return {
        icon: 'graphicEq',
        title: 'Voice model not downloaded',
        hint: 'Download it in Settings, Dubbing, then retry.',
        canRetry: true,
        opensDubbingSettings: true,
      };
    case 'model_unavailable':
      return {
        icon: 'graphicEq',
        title: 'Voice model unavailable',
        hint: 'Choose another model in Settings, Dubbing.',
        canRetry: true,
        opensDubbingSettings: true,
      };
    case 'missing_credentials':
      return {
        icon: 'warning',
        title: 'Udemy sign-in needed',
        hint: 'Sign in to Udemy and accept the token notice, then retry.',
        canRetry: true,
      };
    case 'network_error':
      return { icon: 'cloudOff', title: 'Server unreachable', canRetry: true };
    case 'invalid_request':
    case 'model_not_found':
      return {
        icon: 'warning',
        title: 'Request rejected',
        hint: 'Check the language and voice settings.',
        canRetry: false,
      };
    default:
      return { icon: 'warning', title: 'Something went wrong', canRetry: true };
  }
}
