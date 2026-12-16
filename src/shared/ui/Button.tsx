import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';
import { Icon, type IconName } from './Icon';

const VARIANTS = {
  primary: 'bg-primary text-on-primary shadow-sm hover:opacity-90',
  secondary: 'bg-surface border border-outline-variant text-on-surface hover:bg-surface-low',
  ghost: 'text-primary hover:bg-primary-container',
  danger: 'bg-error-container text-on-error-container hover:opacity-90',
  warning: 'bg-warning text-on-warning hover:opacity-90',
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
        'inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-5 py-2.5 text-label-lg',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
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
        'inline-flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-surface-mid',
        'focus-visible:outline-2 focus-visible:outline-primary',
        className,
      )}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
