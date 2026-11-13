import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

export type IconButtonVariant = 'fill' | 'floating';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'aria-label'> {
  /** Verplicht: de knop heeft geen zichtbare tekst */
  'aria-label': string;
  /** `fill` = grijs vlak (in pagina's); `floating` = wit met schaduw (boven een kaart) */
  variant?: IconButtonVariant;
  /** Doorsnede in px: 44 (standaard) of 48 */
  size?: 44 | 48;
  /** Indien gezet, rendert als <Link> */
  to?: string;
  /** Het icoon (lucide, 22-24 px, aria-hidden) */
  children: ReactNode;
  className?: string;
}

const variants: Record<IconButtonVariant, string> = {
  fill: 'bg-fill text-ink hover:bg-fill-2 active:bg-fill-2',
  floating: 'bg-surface text-ink shadow-float hover:bg-fill active:bg-fill',
};

/** Ronde icoonknop van 44 of 48 px. */
export function IconButton({
  variant = 'fill',
  size = 44,
  to,
  className,
  children,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center rounded-full select-none',
    'transition-[background-color,transform] duration-150 ease-(--ease-soft) active:scale-[0.96]',
    size === 48 ? 'size-12' : 'size-11',
    variants[variant],
    className,
  );

  if (to) {
    return (
      <Link to={to} aria-label={rest['aria-label']} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
