import { Landmark, PiggyBank, Target, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Group, ProgressBar, SectionTitle, useToast } from '../../components/ui';
import { DEMO_IBAN } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatEuro, roundCents } from '../../lib/format';
import { useAbTest } from '../../store/useAbTest';
import { useAppStore } from '../../store/useAppStore';
import type { SavingsGoal } from '../../types';
import { AmountField } from './AmountField';
import { checkAmount, parseAmount, toInputValue } from './amount';
import { GoalList, goalPath } from './GoalList';
import { TextField } from './TextField';

const MAX_TARGET = 10000;

function checkTarget(raw: string): { value?: number; error?: string } {
  const amount = parseAmount(raw);
  if (raw.trim() === '') return { error: 'Vul een doelbedrag in.' };
  if (amount === null) return { error: 'Vul een geldig bedrag in, bijvoorbeeld 25,00.' };
  if (amount <= 0) return { error: 'Het doelbedrag moet hoger zijn dan € 0,00.' };
  if (amount > MAX_TARGET) return { error: `Het doelbedrag mag niet hoger zijn dan ${formatEuro(MAX_TARGET)}.` };
  return { value: amount };
}

/** Formulier voor naam en doelbedrag (nieuw of wijzigen). */
function GoalForm({ goal }: { goal?: SavingsGoal }) {
  const addGoal = useAppStore((s) => s.addGoal);
  const updateGoal = useAppStore((s) => s.updateGoal);
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(goal?.name ?? '');
  const [target, setTarget] = useState(goal ? toInputValue(goal.targetAmount) : '');
  const [nameError, setNameError] = useState<string>();
  const [targetError, setTargetError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const t = checkTarget(target);
    if (!trimmed) setNameError('Geef je spaardoel een naam.');
    if (t.error) setTargetError(t.error);
    if (!trimmed || t.value === undefined) return;

    if (goal) {
      updateGoal(goal.id, trimmed, t.value);
      toast('Spaardoel opgeslagen', { tone: 'success' });
    } else {
      const result = addGoal(trimmed, t.value);
      if (result.ok && result.id) {
        toast('Spaardoel aangemaakt', { tone: 'success' });
        navigate(goalPath(result.id), { replace: true });
      }
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <SectionTitle>{goal ? 'Spaardoel wijzigen' : 'Nieuw spaardoel'}</SectionTitle>
      <TextField
        label="Naam van je doel"
        value={name}
        onChange={(v) => {
          setName(v);
          setNameError(undefined);
        }}
        maxLength={40}
        placeholder="Bijvoorbeeld: nieuwe fiets"
        error={nameError}
      />
      <AmountField
        label="Doelbedrag"
        value={target}
        onChange={(v) => {
          setTarget(v);
          setTargetError(undefined);
        }}
        hint="Een spaardoel is een eigen potje. Je zet er zelf geld in vanaf je saldo."
        error={targetError}
      />
      <Button
        type="submit"
        variant={goal ? 'secondary' : 'accent'}
        size="lg"
        fullWidth
        icon={<Target size={20} aria-hidden />}
      >
        {goal ? 'Wijzigingen opslaan' : 'Spaardoel aanmaken'}
      </Button>
    </form>
  );
}

type MoveMode = 'add' | 'payout';

/** Geld in het potje zetten (vanaf het saldo) of eruit uitbetalen naar de rekening. */
function MoveMoney({ goal }: { goal: SavingsGoal }) {
  const balance = useAppStore((s) => s.balance);
  const addToGoal = useAppStore((s) => s.addToGoal);
  const payoutFromGoal = useAppStore((s) => s.payoutFromGoal);
  const toast = useToast();

  const autoNext = useAbTest((s) => s.variants.goals) === 'A';
  const [mode, setMode] = useState<MoveMode>('add');
  const [raw, setRaw] = useState('');
  const [error, setError] = useState<string>();

  const max = mode === 'add' ? balance : goal.saved;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const check = checkAmount(raw, max);
    if (check.error !== undefined) {
      setError(
        mode === 'payout' && check.error.startsWith('Dit is meer dan je saldo')
          ? `Er zit ${formatEuro(goal.saved)} in dit spaardoel. Kies een lager bedrag.`
          : check.error,
      );
      return;
    }
    const result: { ok: boolean; error?: string; message?: string } =
      mode === 'add' ? addToGoal(goal.id, check.value) : payoutFromGoal(goal.id, check.value);
    if (!result.ok) {
      setError(result.error ?? 'Dat is niet gelukt. Probeer het opnieuw.');
      return;
    }
    toast(
      mode === 'add' && result.message
        ? result.message
        : `${formatEuro(check.value)} is onderweg naar je rekening`,
      { tone: 'success', duration: 6000 },
    );
    setRaw('');
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div role="radiogroup" aria-label="Wat wil je doen?" className="grid grid-cols-2 gap-1 rounded-button bg-fill p-1">
        {(
          [
            ['add', 'Geld toevoegen'],
            ['payout', 'Uitbetalen'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={mode === value}
            onClick={() => {
              setMode(value);
              setError(undefined);
            }}
            className={cn(
              'min-h-11 rounded-button px-2 text-[15px] font-semibold transition-colors duration-150 ease-out',
              mode === value ? 'bg-ink text-white' : 'text-muted hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <AmountField
        label={mode === 'add' ? 'Bedrag vanaf je saldo' : 'Bedrag naar je rekening'}
        value={raw}
        onChange={(v) => {
          setRaw(v);
          setError(undefined);
        }}
        hint={
          mode === 'add'
            ? `Beschikbaar saldo: ${formatEuro(balance)}${
                autoNext ? '. Wat niet meer in dit doel past, gaat naar je volgende spaardoel.' : ''
              }`
            : `In dit spaardoel: ${formatEuro(goal.saved)} · naar ${DEMO_IBAN}`
        }
        error={error}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setRaw(toInputValue(mode === 'add' ? balance : goal.saved));
              setError(undefined);
            }}
          >
            {mode === 'add' ? 'Hele saldo' : 'Alles'}
          </Button>
        }
      />

      <Button
        type="submit"
        variant="accent"
        size="lg"
        fullWidth
        disabled={max <= 0}
        icon={mode === 'add' ? <PiggyBank size={20} aria-hidden /> : <Landmark size={20} aria-hidden />}
      >
        {mode === 'add' ? 'In spaardoel zetten' : 'Uitbetalen'}
      </Button>
    </form>
  );
}

function GoalDetail({ goal }: { goal: SavingsGoal }) {
  const deleteGoal = useAppStore((s) => s.deleteGoal);
  const autoNext = useAbTest((s) => s.variants.goals) === 'A';
  const toast = useToast();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const left = roundCents(Math.max(0, goal.targetAmount - goal.saved));

  const remove = () => {
    deleteGoal(goal.id);
    toast(
      goal.saved > 0 ? `Spaardoel verwijderd. ${formatEuro(goal.saved)} staat weer op je saldo.` : 'Spaardoel verwijderd',
      { tone: 'info' },
    );
    navigate(goalPath(), { replace: true });
  };

  return (
    <div className="flex flex-col gap-8">
      <Group as="section" aria-labelledby="goal-progress" className="flex flex-col gap-3">
        <h2 id="goal-progress">{goal.name}</h2>
        <ProgressBar value={goal.saved} max={goal.targetAmount} label={`Voortgang spaardoel ${goal.name}`} />
        <p className="text-[15px] leading-snug text-muted tabular-nums">
          {formatEuro(goal.saved)} van {formatEuro(goal.targetAmount)}
          {left > 0 ? `, nog ${formatEuro(left)} te gaan` : ', doel behaald'}
        </p>
        {left === 0 && (
          <p className="text-[15px] text-ink">
            {autoNext
              ? 'Dit doel is behaald. Geld dat je toevoegt, gaat naar je volgende spaardoel. Is er geen, dan start er vanzelf een nieuw.'
              : 'Dit doel is behaald. Wil je verder sparen? Stel dan zelf een nieuw spaardoel in.'}
          </p>
        )}
        {left === 0 && !autoNext && (
          <Button variant="secondary" to={goalPath()} className="self-start" icon={<Target size={18} aria-hidden />}>
            Nieuw spaardoel instellen
          </Button>
        )}
      </Group>

      <MoveMoney goal={goal} />

      <GoalForm key={goal.id} goal={goal} />

      {confirmDelete ? (
        <div role="group" aria-label="Spaardoel verwijderen bevestigen" className="flex flex-col gap-3">
          <p className="font-semibold">Weet je zeker dat je dit spaardoel wilt verwijderen?</p>
          {goal.saved > 0 && (
            <p className="text-[15px] text-muted">{formatEuro(goal.saved)} gaat dan terug naar je saldo.</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Annuleren
            </Button>
            <Button variant="danger" onClick={remove} icon={<Trash2 size={18} aria-hidden />}>
              Verwijderen
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="danger-ghost"
          fullWidth
          onClick={() => setConfirmDelete(true)}
          icon={<Trash2 size={18} aria-hidden />}
        >
          Spaardoel verwijderen
        </Button>
      )}
    </div>
  );
}

export default function GoalPage() {
  const [params] = useSearchParams();
  const goals = useAppStore((s) => s.goals);
  const goal = goals.find((g) => g.id === params.get('id'));

  if (goal) return <GoalDetail goal={goal} />;

  return (
    <div className="flex flex-col gap-8">
      {goals.length > 0 && (
        <section aria-labelledby="goals-heading" className="flex flex-col gap-3">
          <SectionTitle>
            <span id="goals-heading">Je spaardoelen</span>
          </SectionTitle>
          <GoalList />
        </section>
      )}
      <GoalForm />
    </div>
  );
}
