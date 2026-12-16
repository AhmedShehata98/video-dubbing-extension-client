import type { Mode } from '@/shared/messaging/types';

export const MODE_OPTIONS: readonly { value: Mode; label: string; description: string }[] = [
  {
    value: 'captions',
    label: 'Captions',
    description: 'Translated subtitle card overlaid on the video player.',
  },
  {
    value: 'dubbing',
    label: 'Dubbing',
    description: 'Translated voice-over plays while original audio is lowered.',
  },
  { value: 'both', label: 'Both', description: 'Captions and AI voice dubbing synced together.' },
];

export function modeLabel(mode: Mode): string {
  return MODE_OPTIONS.find((option) => option.value === mode)?.label ?? mode;
}

/** For phrases such as "Arabic captions and dubbing". */
export function modeSummary(mode: Mode): string {
  return mode === 'both' ? 'captions and dubbing' : mode;
}
