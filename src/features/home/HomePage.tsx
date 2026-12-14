import { ChartColumn, Pencil } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import {
  BigNumber,
  Button,
  CrowdChip,
  Group,
  ListRow,
  SectionTitle,
  Sheet,
  StatusChip,
  inputClassName,
  useToast,
} from '../../components/ui';
import { useLocations } from '../../data/useLocations';
import { useEffectivePosition } from '../../lib/userPosition';
import { distanceKm, formatDate, formatDistance, formatEuro } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';
import type { Transaction } from '../../types';
import { GoalList } from '../wallet/GoalList';
import { txMeta } from '../wallet/txMeta';

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const isReward = transaction.type === 'reward';
  const amountTone = isReward
    ? 'text-muted'
    : transaction.amount > 0
      ? 'text-accent-700'
      : 'text-ink';
  return (
    <ListRow
      as="li"
      icon={txMeta[transaction.type].icon}
      title={transaction.label}
      subtitle={formatDate(transaction.date)}
    >
      <span className={`shrink-0 text-[17px] font-semibold tabular-nums ${amountTone}`}>
        {isReward ? 'Punten' : formatEuro(transaction.amount, { signed: true })}
      </span>
    </ListRow>
  );
}

function NameSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const current = useAppStore((s) => s.userName);
  const setUserName = useAppStore((s) => s.setUserName);
  const toast = useToast();
  const id = useId();
  const [value, setValue] = useState(current);
  const [error, setError] = useState<string>();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = setUserName(value);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast('Je naam is opgeslagen.');
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title="Je naam">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="text-[15px] font-semibold text-ink">
            Hoe mogen we je noemen?
          </label>
          <input
            id={id}
            type="text"
            autoComplete="given-name"
            autoCapitalize="words"
            maxLength={30}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (e.target.value.trim()) setError(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            className={inputClassName}
          />
          {error ? (
            <p id={`${id}-error`} role="alert" className="text-[15px] text-danger-700">
              {error}
            </p>
          ) : (
            <p id={`${id}-hint`} className="text-[15px] text-muted">
              Je naam staat op het startscherm, in de ranglijst en bij je reviews.
            </p>
          )}
        </div>
        <Button type="submit" variant="accent" size="lg" fullWidth>
          Opslaan
        </Button>
      </form>
    </Sheet>
  );
}

export default function HomePage() {
  const userName = useAppStore((s) => s.userName);
  const [nameOpen, setNameOpen] = useState(false);
  const balance = useAppStore((s) => s.balance);
  const transactions = useAppStore((s) => s.transactions);
  const locations = useLocations();
  const userPos = useEffectivePosition();

  const nearest = [...locations]
    .filter((l) => l.status === 'working')
    .sort((a, b) => distanceKm(userPos, a) - distanceKm(userPos, b))[0];

  const historyHiddenBefore = useAppStore((s) => s.historyHiddenBefore);
  const latest = transactions.filter((t) => !historyHiddenBefore || t.date > historyHiddenBefore).slice(0, 3);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="home-balance">
        <button
          type="button"
          onClick={() => setNameOpen(true)}
          aria-label={`Hoi ${userName}. Naam wijzigen`}
          className="-mx-2 -my-1 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[17px] text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-700"
        >
          Hoi {userName}
          <Pencil size={16} aria-hidden />
        </button>
        {nameOpen && <NameSheet open onClose={() => setNameOpen(false)} />}
        <p id="home-balance" className="mt-5 text-[15px] text-muted">
          Saldo
        </p>
        <BigNumber>
          <span aria-live="polite">{formatEuro(balance)}</span>
        </BigNumber>
        <Button variant="accent" size="lg" fullWidth to={ROUTES.connect} className="mt-5">
          Inleveren starten
        </Button>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Dichtbij</SectionTitle>
        {nearest ? (
          <Group padded={false}>
            <ListRow
              to={`${ROUTES.map}?loc=${encodeURIComponent(nearest.id)}`}
              title={nearest.name}
              subtitle={
                <>
                  {formatDistance(distanceKm(userPos, nearest))} van je vandaan
                  <span className="mt-2 flex flex-wrap gap-2">
                    <StatusChip status={nearest.status} />
                    <CrowdChip crowd={nearest.crowd} />
                  </span>
                </>
              }
              className="py-3"
            />
          </Group>
        ) : (
          <Group>
            <p className="text-[15px] text-muted">Er is nu geen werkende automaat in de buurt.</p>
          </Group>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Spaardoelen</SectionTitle>
        <GoalList limit={2} />
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle
          action={
            <Link
              to={ROUTES.wallet}
              className="-mr-2 inline-flex min-h-11 items-center rounded-full px-2 text-[15px] font-semibold text-accent-700"
            >
              Alles bekijken
            </Link>
          }
        >
          Laatste activiteit
        </SectionTitle>
        {latest.length > 0 ? (
          <Group as="ul" padded={false}>
            {latest.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </Group>
        ) : (
          <Group>
            <p className="text-[15px] text-muted">Nog geen activiteit.</p>
          </Group>
        )}
      </section>

      <Group padded={false}>
        <ListRow
          to={ROUTES.stats}
          icon={<ChartColumn size={18} aria-hidden />}
          title="Statistieken"
          subtitle="Jouw inleveren in cijfers"
        />
      </Group>
    </div>
  );
}
