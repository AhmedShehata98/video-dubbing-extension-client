import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Brackets } from './Brackets';
import { IconButton } from './Button';
import { Icon, type IconName } from './Icon';
import { SpecLabel } from './SpecLabel';

interface ScreenProps {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  isCentered?: boolean;
}

export function Screen({ header, footer, children, isCentered }: ScreenProps) {
  return (
    <div className="relative flex min-h-150 w-95 flex-col border border-outline-variant p-4 font-sans text-on-surface blueprint-grid">
      <Brackets variant="frame" />
      {header}
      <main
        className={cn(
          'flex flex-1 animate-screen-in flex-col gap-4 py-4',
          isCentered && 'items-center justify-center text-center',
        )}
      >
        {children}
      </main>
      {footer && <footer className="flex flex-col gap-2 pt-2">{footer}</footer>}
    </div>
  );
}

const STATUS_TONES = {
  accent: 'text-accent',
  success: 'text-secondary',
  warning: 'text-on-warning-container',
  error: 'text-error',
};

interface HeaderStatus {
  /** The monospace line under the title, such as "Ready // Idle". */
  status?: string;
  statusTone?: keyof typeof STATUS_TONES;
}

interface BrandHeaderProps extends HeaderStatus {
  children?: ReactNode;
}

export function BrandHeader({ status, statusTone = 'accent', children }: BrandHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-outline-variant pb-3">
      <div className="flex items-center gap-2">
        <div className="flex size-9 items-center justify-center border border-primary-border bg-primary text-on-primary">
          <Icon name="translate" />
        </div>
        <div className="flex flex-col">
          <span className="text-title-sm">Video Localization</span>
          {status && <SpecLabel className={STATUS_TONES[statusTone]}>{status}</SpecLabel>}
        </div>
      </div>
      {children}
    </header>
  );
}

interface BackHeaderProps extends HeaderStatus {
  title: string;
  onBack: () => void;
  children?: ReactNode;
}

export function BackHeader({
  title,
  onBack,
  status,
  statusTone = 'accent',
  children,
}: BackHeaderProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-outline-variant pb-3">
      <div className="flex items-center gap-2">
        <IconButton icon="arrowBack" label="Back" onClick={onBack} />
        <div className="flex flex-col">
          <h1 className="text-headline-md">{title}</h1>
          {status && <SpecLabel className={STATUS_TONES[statusTone]}>{status}</SpecLabel>}
        </div>
      </div>
      {children}
    </header>
  );
}

const BADGES = {
  primary: 'border-highlight bg-primary-container text-on-primary-container',
  success: 'border-secondary bg-secondary-container text-on-secondary-container',
  warning: 'border-warning-border bg-warning-container text-on-warning-container',
  error: 'border-error bg-error-container text-on-error-container',
  neutral: 'border-outline-variant bg-surface-mid text-on-surface-variant',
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
        'inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono text-spec uppercase',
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
        'relative w-full border border-outline-variant bg-surface-low p-3.5',
        className,
      )}
    >
      <Brackets variant="card" />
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
      <div className={cn('flex size-14 items-center justify-center border', BADGES[tone])}>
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
    <div role="status" className="flex min-h-150 w-95 flex-col gap-4 p-4 blueprint-grid">
      <span className="sr-only">{label}</span>
      <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
      <div className="h-24 animate-pulse border border-outline-variant bg-surface-mid" />
      <div className="h-11 animate-pulse border border-outline-variant bg-surface-mid" />
    </div>
  );
}
