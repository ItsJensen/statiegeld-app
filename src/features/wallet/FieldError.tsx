import { CircleAlert } from 'lucide-react';

interface FieldErrorProps {
  /** Id voor `aria-describedby` van het bijbehorende veld */
  id?: string;
  children: string;
}

/** Foutmelding in danger-700 met icoon. Status nooit alleen met kleur. */
export function FieldError({ id, children }: FieldErrorProps) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-[15px] leading-snug font-semibold text-danger-700">
      <CircleAlert size={18} aria-hidden className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}
