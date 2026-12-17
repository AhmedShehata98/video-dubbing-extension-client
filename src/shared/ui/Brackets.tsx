import { cn } from '@/shared/lib/cn';

const CORNERS = {
  topLeft: 'top-0 left-0 border-t-2 border-l-2',
  topRight: 'top-0 right-0 border-t-2 border-r-2',
  bottomLeft: 'bottom-0 left-0 border-b-2 border-l-2',
  bottomRight: 'right-0 bottom-0 border-r-2 border-b-2',
};

const VARIANTS = {
  frame: ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'],
  card: ['topLeft', 'bottomRight'],
} as const;

/** Corner marks of a drafting frame. The parent must be positioned. */
export function Brackets({ variant }: { variant: keyof typeof VARIANTS }) {
  return VARIANTS[variant].map((corner) => (
    <span
      key={corner}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute border-highlight',
        variant === 'frame' ? 'size-2.5' : 'size-2',
        CORNERS[corner],
      )}
    />
  ));
}
