import arrowBack from '@material-symbols/svg-400/outlined/arrow_back.svg?raw';
import arrowForward from '@material-symbols/svg-400/outlined/arrow_forward.svg?raw';
import check from '@material-symbols/svg-400/outlined/check.svg?raw';
import checkBox from '@material-symbols/svg-400/outlined/check_box-fill.svg?raw';
import autoAwesome from '@material-symbols/svg-400/outlined/wand_stars.svg?raw';
import checkCircle from '@material-symbols/svg-400/outlined/check_circle-fill.svg?raw';
import close from '@material-symbols/svg-400/outlined/close.svg?raw';
import cloudOff from '@material-symbols/svg-400/outlined/cloud_off.svg?raw';
import download from '@material-symbols/svg-400/outlined/download.svg?raw';
import dragIndicator from '@material-symbols/svg-400/outlined/drag_indicator.svg?raw';
import graphicEq from '@material-symbols/svg-400/outlined/graphic_eq.svg?raw';
import info from '@material-symbols/svg-400/outlined/info.svg?raw';
import minimize from '@material-symbols/svg-400/outlined/minimize.svg?raw';
import movie from '@material-symbols/svg-400/outlined/movie.svg?raw';
import pause from '@material-symbols/svg-400/outlined/pause.svg?raw';
import playArrow from '@material-symbols/svg-400/outlined/play_arrow.svg?raw';
import playCircle from '@material-symbols/svg-400/outlined/play_circle.svg?raw';
import radioChecked from '@material-symbols/svg-400/outlined/radio_button_checked.svg?raw';
import radioUnchecked from '@material-symbols/svg-400/outlined/radio_button_unchecked.svg?raw';
import recordVoice from '@material-symbols/svg-400/outlined/record_voice_over.svg?raw';
import refresh from '@material-symbols/svg-400/outlined/refresh.svg?raw';
import settings from '@material-symbols/svg-400/outlined/settings.svg?raw';
import stop from '@material-symbols/svg-400/outlined/stop.svg?raw';
import subtitles from '@material-symbols/svg-400/outlined/subtitles.svg?raw';
import subtitlesOff from '@material-symbols/svg-400/outlined/subtitles_off.svg?raw';
import sync from '@material-symbols/svg-400/outlined/sync.svg?raw';
import syncProblem from '@material-symbols/svg-400/outlined/sync_problem.svg?raw';
import translate from '@material-symbols/svg-400/outlined/translate.svg?raw';
import tune from '@material-symbols/svg-400/outlined/tune.svg?raw';
import warning from '@material-symbols/svg-400/outlined/warning.svg?raw';
import { cn } from '@/shared/lib/cn';

const ICONS = {
  arrowBack,
  arrowForward,
  check,
  checkBox,
  autoAwesome,
  checkCircle,
  close,
  cloudOff,
  download,
  dragIndicator,
  graphicEq,
  info,
  minimize,
  movie,
  pause,
  playArrow,
  playCircle,
  radioChecked,
  radioUnchecked,
  recordVoice,
  refresh,
  settings,
  stop,
  subtitles,
  subtitlesOff,
  sync,
  syncProblem,
  translate,
  tune,
  warning,
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 fill-current *:size-full', className ?? 'size-5')}
      // Static SVG files bundled at build time.
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
