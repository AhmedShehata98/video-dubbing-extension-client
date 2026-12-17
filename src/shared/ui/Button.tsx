import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';
import { Icon, type IconName } from './Icon';

const VARIANTS = {
  primary: 'border-primary-border bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border-outline-variant bg-surface-mid text-on-surface hover:border-highlight',
  ghost: 'border-transparent text-accent hover:border-outline-variant hover:bg-surface-mid',
  danger: 'border-error bg-error-container text-on-error-container hover:opacity-90',
  warning: 'border-warning-border bg-warning-strong text-on-warning-strong hover:opacity-90',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
}

export function Button({ variant = 'primary', icon, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border px-5 py-2.5 text-label-lg transition duration-150 active:scale-98',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {icon && <Icon name={icon} className="size-4.5" />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}

export function IconButton({ icon, label, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'inline-flex size-11 cursor-pointer items-center justify-center border border-outline-variant bg-surface-low transition duration-150 hover:border-highlight active:scale-95',
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
