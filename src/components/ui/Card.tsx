import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li';
  /** Standaard true: 16 px padding. Zet op false voor lijsten die tot de rand lopen. */
  padded?: boolean;
}

/** Wit vlak met rand en afgeronde hoeken. Niet nesten: geen kaart in een kaart. */
export function Card({ as: Tag = 'div', padded = true, className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={cn('rounded-card border border-line bg-surface', padded && 'p-4', className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
