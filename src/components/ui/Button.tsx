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
  // Eén accentknop per scherm. Witte tekst op accent haalt 3,4:1: daarom altijd 17 px vet.
  accent: 'bg-accent text-white font-bold hover:bg-accent-700 active:bg-accent-700',
  // Stevige secundaire actie
  primary: 'bg-ink text-white hover:bg-ink/90 active:bg-ink/80',
  secondary: 'bg-fill text-ink hover:bg-fill-2 active:bg-fill-2',
  ghost: 'bg-transparent text-accent-700 hover:bg-fill active:bg-fill-2',
};

const disabledStyle = 'bg-fill-2 text-muted';

const sizes: Record<ButtonSize, string> = {
  md: 'h-13 px-6',
  lg: 'h-14 px-7',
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
    'inline-flex min-w-11 items-center justify-center gap-2 rounded-button text-[17px] leading-none font-semibold',
    'transition-[background-color,transform] duration-150 ease-(--ease-soft) select-none',
    sizes[size],
    disabled ? disabledStyle : cn(variants[variant], 'active:scale-[0.98]'),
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
