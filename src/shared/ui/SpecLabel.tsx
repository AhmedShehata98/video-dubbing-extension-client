import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** The small monospace caption that names a field or a section. */
export function SpecLabel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn('font-mono text-spec uppercase', className ?? 'text-label')}>
      {children}
    </span>
  );
}
