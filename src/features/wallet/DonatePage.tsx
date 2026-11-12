import { BadgeCheck, CircleCheck, Heart } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, Card, Chip, EmptyState, ProgressBar } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { AmountField } from './AmountField';
import { checkAmount, toInputValue } from './amount';

type Choice = '0.5' | '1' | 'all' | 'custom';

const CHOICES: { id: Choice; label: string }[] = [
  { id: '0.5', label: '€ 0,50' },
  { id: '1', label: '€ 1,00' },
  { id: 'all', label: 'Alles' },
  { id: 'custom', label: 'Eigen bedrag' },
];

interface Done {
  charityName: string;
  amount: number;
}

export default function DonatePage() {
  const balance = useAppStore((s) => s.balance);
  const charities = useAppStore((s) => s.charities);
  const donate = useAppStore((s) => s.donate);

  const [charityId, setCharityId] = useState<string | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [custom, setCustom] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState<Done | null>(null);

  if (done) {
    return (
      <Card as="section" aria-labelledby="donate-done" className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent-700">
          <CircleCheck size={32} aria-hidden />
        </span>
        <div role="status" className="flex flex-col gap-1">
          <h2 id="donate-done">Bedankt voor je donatie!</h2>
          <p>
            Je hebt <strong>{formatEuro(done.amount)}</strong> gedoneerd aan {done.charityName}.
          </p>
          <p className="text-muted">
            Je nieuwe saldo is <strong className="text-ink">{formatEuro(balance)}</strong>.
          </p>
        </div>
        <Button to={ROUTES.wallet} variant="primary" fullWidth className="mt-2">
          Terug naar saldo
        </Button>
      </Card>
    );
  }

  if (balance <= 0) {
    return (
      <Card>
        <EmptyState
          icon={<Heart size={32} aria-hidden />}
          title="Je saldo is € 0,00"
          description="Lever eerst statiegeld in om te kunnen doneren."
          action={
            <Button to={ROUTES.map} variant="accent">
              Zoek een automaat
            </Button>
          }
        />
      </Card>
    );
  }

  const selectCharity = (id: string) => {
    setCharityId(id);
    setError(undefined);
  };

  const selectChoice = (next: Choice) => {
    setChoice(next);
    setError(undefined);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const charity = charities.find((c) => c.id === charityId);
    if (!charity) {
      setError('Kies eerst een goed doel.');
      return;
    }
    if (!choice) {
      setError('Kies een bedrag.');
      return;
    }
    const raw = choice === 'all' ? toInputValue(balance) : choice === 'custom' ? custom : toInputValue(Number(choice));
    const check = checkAmount(raw, balance);
    if (check.error !== undefined) {
      setError(check.error);
      return;
    }
    const result = donate(charity.id, check.value);
    if (!result.ok) {
      setError(result.error ?? 'Doneren is niet gelukt. Probeer het opnieuw.');
      return;
    }
    setDone({ charityName: charity.name, amount: check.value });
  };

  const selected = charities.find((c) => c.id === charityId);

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <p className="text-muted">
        Je saldo is <strong className="text-ink">{formatEuro(balance)}</strong>. Een donatie is eenmalig; je kiest elke
        keer zelf.
      </p>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-[18px] font-bold text-primary">1. Kies een goed doel</legend>
        {charities.map((charity) => {
          const isSelected = charity.id === charityId;
          return (
            <label
              key={charity.id}
              className={cn(
                'flex cursor-pointer flex-col gap-2 rounded-card border-2 bg-surface p-4 transition-colors duration-150',
                'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600',
                isSelected ? 'border-primary-600 bg-primary-600/5' : 'border-line hover:border-primary-600/50',
              )}
            >
              <input
                type="radio"
                name="charity"
                value={charity.id}
                checked={isSelected}
                onChange={() => selectCharity(charity.id)}
                className="sr-only"
              />
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-primary">{charity.name}</span>
                {charity.verified && (
                  <Chip tone="ok" icon={<BadgeCheck size={14} aria-hidden />}>
                    Geverifieerd
                  </Chip>
                )}
              </span>
              <span className="text-small text-muted">{charity.description}</span>
              <ProgressBar
                value={charity.raisedAmount}
                max={charity.goalAmount}
                label={`Opgehaald voor ${charity.name}`}
              />
              <span className="text-small tabular-nums text-muted">
                {formatEuro(charity.raisedAmount)} van {formatEuro(charity.goalAmount)} opgehaald
              </span>
            </label>
          );
        })}
      </fieldset>

      {selected && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-[18px] font-bold text-primary">2. Kies een bedrag voor {selected.name}</legend>
          <div className="grid grid-cols-2 gap-3">
            {CHOICES.map((c) => (
              <label
                key={c.id}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center justify-center rounded-button border-2 px-3 text-center font-semibold transition-colors duration-150',
                  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600',
                  choice === c.id
                    ? 'border-primary-600 bg-primary-600/10 text-primary-600'
                    : 'border-line bg-surface text-ink hover:border-primary-600/50',
                )}
              >
                <input
                  type="radio"
                  name="amount-choice"
                  value={c.id}
                  checked={choice === c.id}
                  onChange={() => selectChoice(c.id)}
                  className="sr-only"
                />
                {c.id === 'all' ? `Alles (${formatEuro(balance)})` : c.label}
              </label>
            ))}
          </div>

          {choice === 'custom' && (
            <AmountField
              label="Eigen bedrag"
              value={custom}
              onChange={(v) => {
                setCustom(v);
                setError(undefined);
              }}
              hint="Je kunt een komma gebruiken, bijvoorbeeld 2,50."
              error={error}
              autoFocus
            />
          )}
          {choice !== 'custom' && error && (
            <p role="alert" className="text-small font-semibold text-danger-700">
              {error}
            </p>
          )}

          <Button type="submit" variant="accent" size="lg" fullWidth icon={<Heart size={20} aria-hidden />}>
            Doneer
          </Button>
        </fieldset>
      )}

      {!selected && error && (
        <p role="alert" className="text-small font-semibold text-danger-700">
          {error}
        </p>
      )}
    </form>
  );
}
