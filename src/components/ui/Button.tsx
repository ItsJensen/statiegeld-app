import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Icoon vóór de tekst (bv. <Heart size={20} aria-hidden />) */
  icon?: ReactNode;
  /** Indien gezet, rendert de knop als <Link> naar dit pad (en niet als <button>). */
  to?: string;
  className?: string;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-600 active:bg-primary-600',
  secondary: 'bg-surface text-primary-600 border-2 border-primary-600 hover:bg-primary-600/10 active:bg-primary-600/15',
  ghost: 'bg-transparent text-primary-600 hover:bg-primary-600/10 active:bg-primary-600/15',
  // Witte tekst op accent haalt 3,4:1: daarom altijd vet en minimaal 18 px (groot-tekst-regel).
  accent: 'bg-accent text-white font-bold text-[18px] hover:bg-accent-700 active:bg-accent-700',
};

const disabledStyle = 'bg-line text-muted border-transparent hover:bg-line active:bg-line';

const sizes: Record<ButtonSize, string> = {
  md: 'min-h-12 px-5',
  lg: 'min-h-14 px-6 text-[18px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
  to,
  className,
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = cn(
    'inline-flex min-w-11 items-center justify-center gap-2 rounded-button font-semibold',
    'transition-colors duration-150 ease-out select-none',
    sizes[size],
    disabled ? disabledStyle : variants[variant],
    fullWidth && 'w-full',
    className,
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={classes}>
        {icon}
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...rest}>
      {icon}
      {children}
    </button>
  );
}
