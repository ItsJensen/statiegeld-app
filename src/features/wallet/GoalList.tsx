import { ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';
import { Check } from 'lucide-react';
import { Chip, Group, ListRow, ProgressBar } from '../../components/ui';
import { formatEuro, roundCents } from '../../lib/format';
import { useAppStore } from '../../store/useAppStore';

export function goalPath(id?: string): string {
  return id ? `${ROUTES.goal}?id=${encodeURIComponent(id)}` : ROUTES.goal;
}

/** Lijst met spaardoelen (eigen potjes) en een knop om er een toe te voegen. */
export function GoalList({ limit }: { limit?: number }) {
  const goals = useAppStore((s) => s.goals);
  const shown = limit ? goals.slice(0, limit) : goals;

  return (
    <Group as="ul" padded={false}>
      {shown.map((goal) => {
        const left = roundCents(Math.max(0, goal.targetAmount - goal.saved));
        return (
          <li key={goal.id} className="border-b border-line last:border-b-0">
            <Link
              to={goalPath(goal.id)}
              className="block p-4 transition-colors duration-150 hover:bg-fill-2/60 active:bg-fill-2"
            >
              <span className="flex items-center gap-3">
                <span className="min-w-0 flex-1 text-[17px] leading-snug font-semibold text-ink">{goal.name}</span>
                <span className="shrink-0 text-[15px] text-muted tabular-nums">
                  {formatEuro(goal.saved)} van {formatEuro(goal.targetAmount)}
                </span>
                <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />
              </span>
              <ProgressBar
                className="mt-3"
                value={goal.saved}
                max={goal.targetAmount}
                label={`Voortgang spaardoel ${goal.name}`}
              />
              {left > 0 ? (
                <span className="mt-2 block text-[15px] text-muted">Nog {formatEuro(left)} te gaan</span>
              ) : (
                <Chip tone="ok" icon={<Check size={16} aria-hidden />} className="mt-2">
                  Behaald
                </Chip>
              )}
            </Link>
          </li>
        );
      })}
      <li>
        <ListRow
          to={ROUTES.goal}
          icon={<Plus size={20} aria-hidden />}
          title={goals.length === 0 ? 'Spaardoel instellen' : 'Nieuw spaardoel'}
          subtitle={goals.length === 0 ? 'Zet geld apart in een eigen potje.' : undefined}
        />
      </li>
    </Group>
  );
}
