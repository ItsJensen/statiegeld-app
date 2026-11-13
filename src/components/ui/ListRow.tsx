import { ChevronRight } from 'lucide-react';
import type { CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

export interface ListRowProps {
  /** Hoofdtekst van de rij */
  title: ReactNode;
  /** Tweede regel, 15 px muted */
  subtitle?: ReactNode;
  /** Icoon links (decoratief, aria-hidden zelf zetten); komt in een witte cirkel van 36 px */
  icon?: ReactNode;
  /** Waarde rechts in muted tekst, bv. "€ 3,40" */
  value?: ReactNode;
  /** Vrije inhoud rechts (chip, schakelaar, ...), na `value` en vóór de chevron */
  children?: ReactNode;
  /** Chevron rechts. Standaard true als `to` gezet is, anders false. */
  chevron?: boolean;
  /** Rij is een link naar dit pad */
  to?: string;
  /** Rij is een knop */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Alleen voor statische rijen en voor <li>-wrapping: 'li' binnen <Group as="ul">. Standaard 'div'. */
  as?: 'div' | 'li';
  /** Markeert de rij als de huidige/eigen rij (aria-current), bv. jouw plek in een ranglijst */
  current?: boolean;
  className?: string;
  'aria-label'?: string;
}

/**
 * Rij in een `<Group padded={false}>`. Minimaal 56 px hoog. Tussen opeenvolgende rijen
 * komt automatisch een haarlijn die links inspringt tot de tekst. Met `to` of `onClick`
 * is de hele rij aanraakbaar.
 */
export function ListRow({
  title,
  subtitle,
  icon,
  value,
  children,
  chevron,
  to,
  onClick,
  as = 'div',
  current,
  className,
  'aria-label': ariaLabel,
}: ListRowProps) {
  const interactive = Boolean(to || onClick);
  const showChevron = chevron ?? Boolean(to);
  const ariaCurrent = current ? ('true' as const) : undefined;
  const style = { '--row-inset': icon ? '64px' : '16px' } as CSSProperties;

  const content = (
    <>
      {icon && (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-snug text-ink">{title}</span>
        {subtitle && <span className="block text-[15px] leading-snug text-muted">{subtitle}</span>}
      </span>
      {value != null && (
        <span className="shrink-0 text-[17px] text-muted tabular-nums">{value}</span>
      )}
      {children}
      {showChevron && <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />}
    </>
  );

  const inner = 'flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left';
  const pressable = 'transition-colors duration-150 hover:bg-fill-2/60 active:bg-fill-2';
  const Wrapper = as;

  // Eén element: de rij zelf draagt .list-row (haarlijn) en is tegelijk de link/knop.
  if (as === 'div' && interactive) {
    if (to) {
      return (
        <Link
          to={to}
          style={style}
          aria-label={ariaLabel}
          aria-current={ariaCurrent}
          className={cn('list-row', inner, pressable, 'text-ink', className)}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        style={style}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        className={cn('list-row', inner, pressable, className)}
      >
        {content}
      </button>
    );
  }

  // <li> (of statische div): de wrapper draagt .list-row, de link/knop vult de rij.
  if (interactive) {
    return (
      <Wrapper style={style} aria-current={ariaCurrent} className={cn('list-row', className)}>
        {to ? (
          <Link to={to} aria-label={ariaLabel} className={cn(inner, pressable, 'text-ink')}>
            {content}
          </Link>
        ) : (
          <button type="button" onClick={onClick} aria-label={ariaLabel} className={cn(inner, pressable)}>
            {content}
          </button>
        )}
      </Wrapper>
    );
  }

  return (
    <Wrapper style={style} aria-label={ariaLabel} aria-current={ariaCurrent} className={cn('list-row', inner, className)}>
      {content}
    </Wrapper>
  );
}
