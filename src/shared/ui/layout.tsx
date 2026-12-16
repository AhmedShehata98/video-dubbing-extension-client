import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { IconButton } from './Button';
import { Icon, type IconName } from './Icon';

interface ScreenProps {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  isCentered?: boolean;
}

export function Screen({ header, footer, children, isCentered }: ScreenProps) {
  return (
    <div className="flex min-h-150 w-95 flex-col bg-surface p-4 font-sans text-on-surface">
      {header}
      <main
        className={cn(
          'flex flex-1 flex-col gap-4 py-4',
          isCentered && 'items-center justify-center text-center',
        )}
      >
        {children}
      </main>
      {footer && <footer className="flex flex-col gap-2 pt-2">{footer}</footer>}
    </div>
  );
}

export function BrandHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="flex items-center justify-between border-b border-outline-variant pb-3">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded bg-primary text-on-primary">
          <Icon name="translate" className="size-4.5" />
        </div>
        <span className="text-title-sm">Video Localization</span>
      </div>
      {children}
    </header>
  );
}

interface BackHeaderProps {
  title: string;
  onBack: () => void;
  children?: ReactNode;
}

export function BackHeader({ title, onBack, children }: BackHeaderProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-outline-variant pb-3">
      <div className="flex items-center gap-2">
        <IconButton icon="arrowBack" label="Back" onClick={onBack} />
        <h1 className="text-headline-md">{title}</h1>
      </div>
      {children}
    </header>
  );
}

const BADGES = {
  primary: 'bg-primary-container text-on-primary-container',
  success: 'bg-secondary-container text-on-secondary-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-mid text-on-surface-variant',
};

interface BadgeProps {
  tone?: keyof typeof BADGES;
  icon?: IconName;
  children: ReactNode;
}

export function Badge({ tone = 'primary', icon, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm',
        BADGES[tone],
      )}
    >
      {icon && <Icon name={icon} className="size-3.5" />}
      {children}
    </span>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'w-full rounded-md border border-outline-variant bg-surface-low p-3.5',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface StatusProps {
  icon: IconName;
  tone: keyof typeof BADGES;
  title: string;
  message: string;
}

/** The large icon, title and message block of the status screens. */
export function Status({ icon, tone, title, message }: StatusProps) {
  return (
    <>
      <div className={cn('flex size-14 items-center justify-center rounded-full', BADGES[tone])}>
        <Icon name={icon} className="size-7" />
      </div>
      <div className="flex max-w-72 flex-col gap-1.5">
        <h1 className="text-headline-lg text-balance">{title}</h1>
        <p className="text-body-md text-pretty break-words text-on-surface-variant">{message}</p>
      </div>
    </>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-150 w-95 flex-col gap-4 bg-surface p-4">
      <span className="sr-only">{label}</span>
      <div className="h-11 animate-pulse rounded-md bg-surface-mid" />
      <div className="h-24 animate-pulse rounded-md bg-surface-mid" />
      <div className="h-11 animate-pulse rounded-md bg-surface-mid" />
    </div>
  );
}
