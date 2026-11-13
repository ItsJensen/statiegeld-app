import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface GroupProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li' | 'ul' | 'ol';
  /**
   * Standaard true: 16 px padding. Zet op false voor lijsten met <ListRow>'s die tot de
   * rand lopen (de rijen krijgen dan ook afgeronde hoeken bij ingedrukt).
   */
  padded?: boolean;
}

/**
 * Gegroepeerd vlak: `fill`-achtergrond, radius 20, geen rand en geen schaduw.
 * Nooit een Group in een Group. Voor lijsten: `<Group padded={false}>` met <ListRow>'s.
 */
export function Group({ as: Tag = 'div', padded = true, className, children, ...rest }: GroupProps) {
  return (
    <Tag
      className={cn('rounded-group bg-fill', padded ? 'p-4' : 'overflow-hidden', className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
