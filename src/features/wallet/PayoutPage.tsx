import { Landmark, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, EmptyState, Group, ListRow } from '../../components/ui';
import { DEMO_IBAN } from '../../data/constants';
import { formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { AmountField } from './AmountField';
import { checkAmount, toInputValue } from './amount';
import { ResultView } from './ResultView';

export default function PayoutPage() {
  const balance = useAppStore((s) => s.balance);
  const payout = useAppStore((s) => s.payout);

  const [raw, setRaw] = useState(() => toInputValue(balance));
  const [error, setError] = useState<string | undefined>();
  const [paidAmount, setPaidAmount] = useState<number | null>(null);

  if (paidAmount !== null) {
    return (
      <ResultView id="payout-done" title="Binnen 5 seconden op je rekening" newBalance={balance}>
        <strong>{formatEuro(paidAmount)}</strong> is onderweg naar <span className="tabular-nums">{DEMO_IBAN}</span>.
      </ResultView>
    );
  }

  if (balance <= 0) {
    return (
      <Group>
        <EmptyState
          icon={<Landmark size={32} aria-hidden />}
          title="Er is niets om uit te betalen"
          description="Je saldo is € 0,00. Lever eerst statiegeld in."
          action={
            <Button to={ROUTES.map} variant="accent">
              Zoek een automaat
            </Button>
          }
        />
      </Group>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const check = checkAmount(raw, balance);
    if (check.error !== undefined) {
      setError(check.error);
      return;
    }
    const result = payout(check.value);
    if (!result.ok) {
      setError(result.error ?? 'Uitbetalen is niet gelukt. Probeer het opnieuw.');
      return;
    }
    setPaidAmount(check.value);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-8" noValidate>
      <div className="flex flex-col items-start gap-2">
        <div className="w-full">
          <AmountField
            size="lg"
            label="Bedrag"
            value={raw}
            onChange={(v) => {
              setRaw(v);
              setError(undefined);
            }}
            hint="Standaard je hele saldo. Je kunt een lager bedrag invullen."
            error={error}
          />
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            setRaw(toInputValue(balance));
            setError(undefined);
          }}
        >
          Hele saldo
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <Group padded={false}>
          <ListRow icon={<Wallet size={20} aria-hidden />} title="Beschikbaar saldo" value={formatEuro(balance)} />
          <ListRow
            icon={<Landmark size={20} aria-hidden />}
            title="Naar rekening"
            subtitle={<span className="tabular-nums">{DEMO_IBAN}</span>}
          />
        </Group>
        <p className="px-1 text-[13px] leading-snug font-medium text-muted">
          Demorekening, je kunt deze niet wijzigen.
        </p>
      </div>

      <Button type="submit" variant="accent" size="lg" fullWidth icon={<Landmark size={20} aria-hidden />}>
        Uitbetalen
      </Button>
    </form>
  );
}
