import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface SectionTitleProps {
  children: ReactNode;
  /** Heading-niveau; standaard h2 */
  as?: 'h2' | 'h3';
  /** Optionele actie rechts, bv. <Button variant="ghost"> of een link */
  action?: ReactNode;
  className?: string;
}

/** Sectiekop: gewone h2 (20 px / 700). Geen hoofdletter-labels met letterspatiëring. */
export function SectionTitle({ children, as: Tag = 'h2', action, className }: SectionTitleProps) {
  const heading = (
    <Tag className={cn('text-[20px] leading-tight font-bold tracking-[-0.01em] text-ink', !action && className)}>
      {children}
    </Tag>
  );
  if (!action) return heading;
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      {heading}
      <div className="shrink-0">{action}</div>
    </div>
  );
}
