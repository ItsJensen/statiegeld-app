import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Optionele actie rechts, bv. een <Button variant="ghost"> */
  action?: ReactNode;
  className?: string;
}

/**
 * Intro-blok bovenaan een pagina (h2 + uitleg). De paginatitel zelf staat al (h1) in de
 * header van de AppShell, herhaal die dus niet: gebruik dit voor een kop als "Kies een goed doel".
 */
export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="text-[22px]">{title}</h2>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
