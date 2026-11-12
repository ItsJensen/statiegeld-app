import { CircleCheck, Landmark } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, Card, EmptyState } from '../../components/ui';
import { DEMO_IBAN } from '../../data/constants';
import { formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { AmountField } from './AmountField';
import { checkAmount, toInputValue } from './amount';

export default function PayoutPage() {
  const balance = useAppStore((s) => s.balance);
  const payout = useAppStore((s) => s.payout);

  const [raw, setRaw] = useState(() => toInputValue(balance));
  const [error, setError] = useState<string | undefined>();
  const [paidAmount, setPaidAmount] = useState<number | null>(null);

  if (paidAmount !== null) {
    return (
      <Card as="section" aria-labelledby="payout-done" className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent-700">
          <CircleCheck size={32} aria-hidden />
        </span>
        <div role="status" className="flex flex-col gap-1">
          <h2 id="payout-done">Binnen 5 seconden op je rekening</h2>
          <p>
            <strong>{formatEuro(paidAmount)}</strong> is onderweg naar {DEMO_IBAN}.
          </p>
          <p className="text-muted">
            Je nieuwe saldo is <strong className="text-ink">{formatEuro(balance)}</strong>.
          </p>
        </div>
        <Button to={ROUTES.wallet} fullWidth className="mt-2">
          Terug naar saldo
        </Button>
      </Card>
    );
  }

  if (balance <= 0) {
    return (
      <Card>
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
      </Card>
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
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <Card className="flex flex-col gap-1">
        <p className="text-small text-muted">Beschikbaar saldo</p>
        <p className="text-[24px] font-bold tabular-nums text-primary">{formatEuro(balance)}</p>
      </Card>

      <div className="flex flex-col gap-2">
        <AmountField
          label="Bedrag"
          value={raw}
          onChange={(v) => {
            setRaw(v);
            setError(undefined);
          }}
          hint="Standaard je hele saldo. Je kunt een lager bedrag invullen."
          error={error}
        />
        <Button
          variant="ghost"
          className="self-start"
          onClick={() => {
            setRaw(toInputValue(balance));
            setError(undefined);
          }}
        >
          Hele saldo
        </Button>
      </div>

      <Card className="flex flex-col gap-1">
        <p className="text-small text-muted">Naar rekening</p>
        <p className="font-semibold tabular-nums">{DEMO_IBAN}</p>
        <p className="text-small text-muted">Demorekening, je kunt deze niet wijzigen.</p>
      </Card>

      <Button type="submit" variant="accent" size="lg" fullWidth icon={<Landmark size={20} aria-hidden />}>
        Uitbetalen
      </Button>
    </form>
  );
}
