import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, Group, ListRow } from '../../components/ui';
import { formatEuro } from '../../lib/format';

interface ResultViewProps {
  /** Id van de h2, voor `aria-labelledby` */
  id: string;
  title: string;
  /** Beschrijving van wat er gebeurd is */
  children: ReactNode;
  newBalance: number;
}

/** Bevestiging na doneren of uitbetalen: vinkje in groene cirkel, tekst, nieuw saldo, knop terug. */
export function ResultView({ id, title, children, newBalance }: ResultViewProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col items-center gap-6 pt-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-accent text-white">
        <Check size={32} strokeWidth={3} aria-hidden />
      </span>
      <div role="status" className="flex w-full flex-col items-center gap-5">
        <div className="flex flex-col gap-2">
          <h2 id={id}>{title}</h2>
          <p>{children}</p>
        </div>
        <Group padded={false} className="w-full text-left">
          <ListRow title="Nieuw saldo" value={<strong className="text-ink">{formatEuro(newBalance)}</strong>} />
        </Group>
      </div>
      <Button to={ROUTES.wallet} variant="accent" size="lg" fullWidth>
        Terug naar saldo
      </Button>
    </section>
  );
}
