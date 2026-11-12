import { Target, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Card, ProgressBar, useToast } from '../../components/ui';
import { formatEuro, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import { AmountField } from './AmountField';
import { parseAmount, toInputValue } from './amount';
import { TextField } from './TextField';

const MAX_TARGET = 10000;

export default function GoalPage() {
  const balance = useAppStore((s) => s.balance);
  const savingsGoal = useAppStore((s) => s.savingsGoal);
  const setSavingsGoal = useAppStore((s) => s.setSavingsGoal);
  const toast = useToast();

  const [name, setName] = useState(savingsGoal?.name ?? '');
  const [target, setTarget] = useState(savingsGoal ? toInputValue(savingsGoal.targetAmount) : '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [targetError, setTargetError] = useState<string | undefined>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const amount = parseAmount(target);
    let ok = true;

    if (trimmed === '') {
      setNameError('Geef je spaardoel een naam.');
      ok = false;
    }
    if (target.trim() === '') {
      setTargetError('Vul een doelbedrag in.');
      ok = false;
    } else if (amount === null) {
      setTargetError('Vul een geldig bedrag in, bijvoorbeeld 25,00.');
      ok = false;
    } else if (amount <= 0) {
      setTargetError('Het doelbedrag moet hoger zijn dan € 0,00.');
      ok = false;
    } else if (amount > MAX_TARGET) {
      setTargetError(`Het doelbedrag mag niet hoger zijn dan ${formatEuro(MAX_TARGET)}.`);
      ok = false;
    }
    if (!ok || amount === null) return;

    setSavingsGoal({ name: trimmed, targetAmount: amount });
    setName(trimmed);
    setTarget(toInputValue(amount));
    toast('Spaardoel opgeslagen', { tone: 'success' });
  };

  const remove = () => {
    setSavingsGoal(null);
    setName('');
    setTarget('');
    setNameError(undefined);
    setTargetError(undefined);
    setConfirmDelete(false);
    toast('Spaardoel verwijderd', { tone: 'info' });
  };

  const left = savingsGoal ? roundCents(Math.max(0, savingsGoal.targetAmount - balance)) : 0;

  return (
    <div className="flex flex-col gap-5">
      {savingsGoal && (
        <Card as="section" aria-labelledby="goal-progress" className="flex flex-col gap-2">
          <h2 id="goal-progress" className="text-[18px]">
            {savingsGoal.name}
          </h2>
          <ProgressBar
            value={balance}
            max={savingsGoal.targetAmount}
            label={`Voortgang spaardoel ${savingsGoal.name}`}
          />
          <p className="text-small tabular-nums text-muted">
            {formatEuro(Math.min(balance, savingsGoal.targetAmount))} van {formatEuro(savingsGoal.targetAmount)}
            {left > 0 ? `, nog ${formatEuro(left)} te gaan` : ', doel bereikt'}
          </p>
        </Card>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <h2 className="text-[18px]">{savingsGoal ? 'Spaardoel wijzigen' : 'Nieuw spaardoel'}</h2>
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
          hint="Je voortgang is je saldo ten opzichte van dit bedrag."
          error={targetError}
        />
        <Button type="submit" variant="accent" size="lg" fullWidth icon={<Target size={20} aria-hidden />}>
          {savingsGoal ? 'Wijzigingen opslaan' : 'Spaardoel opslaan'}
        </Button>
      </form>

      {savingsGoal &&
        (confirmDelete ? (
          <div role="group" aria-label="Spaardoel verwijderen bevestigen" className="flex flex-col gap-3">
            <p className="font-semibold">Weet je zeker dat je dit spaardoel wilt verwijderen?</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
                Annuleren
              </Button>
              <Button onClick={remove} icon={<Trash2 size={18} aria-hidden />}>
                Verwijderen
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" fullWidth onClick={() => setConfirmDelete(true)} icon={<Trash2 size={18} aria-hidden />}>
            Spaardoel verwijderen
          </Button>
        ))}
    </div>
  );
}
