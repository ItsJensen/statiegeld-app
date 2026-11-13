import { BadgeCheck, Check, Heart } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { ROUTES } from '../../app/routes';
import { Button, Chip, EmptyState, Group, ProgressBar } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatEuro, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { AmountField } from './AmountField';
import { checkAmount, parseAmount, toInputValue } from './amount';
import { FieldError } from './FieldError';
import { ResultView } from './ResultView';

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
      <ResultView id="donate-done" title="Bedankt voor je donatie!" newBalance={balance}>
        Je hebt <strong>{formatEuro(done.amount)}</strong> gedoneerd aan {done.charityName}.
      </ResultView>
    );
  }

  if (balance <= 0) {
    return (
      <Group>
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
      </Group>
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

  const pickedAmount: number | null =
    choice === 'all'
      ? roundCents(balance)
      : choice === 'custom'
        ? parseAmount(custom)
        : choice
          ? Number(choice)
          : null;
  const submitLabel = pickedAmount !== null && pickedAmount > 0 ? `Doneer ${formatEuro(pickedAmount)}` : 'Doneer';

  return (
    <form onSubmit={submit} className="flex flex-col gap-8" noValidate>
      <p className="text-muted">
        Je saldo is <strong className="text-ink tabular-nums">{formatEuro(balance)}</strong>. Een donatie is eenmalig;
        je kiest elke keer zelf.
      </p>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-3 p-0 text-[20px] leading-tight font-bold tracking-[-0.01em] text-ink">
          Kies een goed doel
        </legend>
        <Group padded={false}>
          {charities.map((charity) => {
            const isSelected = charity.id === charityId;
            return (
              <label
                key={charity.id}
                style={{ '--row-inset': '16px' } as CSSProperties}
                className={cn(
                  'list-row flex min-h-14 cursor-pointer items-start gap-3 p-4 transition-colors duration-150',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent-700',
                  isSelected ? 'bg-accent/12' : 'hover:bg-fill-2/60 active:bg-fill-2',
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
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[17px] leading-snug font-semibold text-ink">{charity.name}</span>
                    {charity.verified && (
                      <Chip tone="ok" icon={<BadgeCheck size={14} aria-hidden />}>
                        Geverifieerd
                      </Chip>
                    )}
                  </span>
                  <span className="text-[15px] leading-snug text-muted">{charity.description}</span>
                  <ProgressBar
                    value={charity.raisedAmount}
                    max={charity.goalAmount}
                    label={`Opgehaald voor ${charity.name}`}
                    className="mt-1"
                  />
                  <span className="text-[13px] leading-snug font-medium text-muted tabular-nums">
                    {formatEuro(charity.raisedAmount)} van {formatEuro(charity.goalAmount)} opgehaald
                  </span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-150',
                    isSelected ? 'bg-accent text-white' : 'bg-surface text-transparent ring-2 ring-muted/80 ring-inset',
                  )}
                >
                  <Check size={18} strokeWidth={3} />
                </span>
              </label>
            );
          })}
        </Group>
      </fieldset>

      {selected && (
        <div className="flex flex-col gap-5">
          <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <legend className="mb-3 p-0 text-[20px] leading-tight font-bold tracking-[-0.01em] text-ink">
              Kies een bedrag voor {selected.name}
            </legend>
            <div className="flex flex-wrap gap-2">
              {CHOICES.map((c) => (
                <label
                  key={c.id}
                  className={cn(
                    'flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-4 text-center text-[17px] leading-none font-semibold tabular-nums transition-colors duration-150',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-700',
                    choice === c.id ? 'bg-ink text-white' : 'bg-fill text-ink hover:bg-fill-2',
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
          </fieldset>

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
          {choice !== 'custom' && error && <FieldError>{error}</FieldError>}

          <Button type="submit" variant="accent" size="lg" fullWidth icon={<Heart size={20} aria-hidden />}>
            {submitLabel}
          </Button>
        </div>
      )}

      {!selected && error && <FieldError>{error}</FieldError>}
    </form>
  );
}
