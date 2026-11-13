import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'surface' | 'ghost' | 'accent' | 'danger' | 'danger-ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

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
  // Zoals secondary, maar wit: voor een knop binnen een Group (fill), waar secondary onzichtbaar zou zijn.
  surface: 'bg-surface text-ink hover:bg-fill-2 active:bg-fill-2',
  ghost: 'bg-transparent text-accent-700 hover:bg-fill active:bg-fill-2',
  // Onomkeerbare actie (bv. verwijderen) na bevestiging; danger-ghost voor de eerste, lichte stap.
  danger: 'bg-danger-700 text-white hover:bg-danger-700/90 active:bg-danger-700/80',
  'danger-ghost': 'bg-transparent text-danger-700 hover:bg-fill active:bg-fill-2',
};

const disabledStyle = 'bg-fill-2 text-muted';

// sm: compacte actie in een rij of naast een veld (44 px = minimaal aanraakdoel).
const sizes: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-[15px]',
  md: 'h-13 px-6 text-[17px]',
  lg: 'h-14 px-7 text-[17px]',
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
    'inline-flex min-w-11 items-center justify-center gap-2 rounded-button leading-none font-semibold',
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
