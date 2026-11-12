import { Card, Chip } from '../../components/ui';
import { cn } from '../../lib/cn';
import { leaderboard } from '../../data/leaderboard';
import { useAppStore } from '../../store/useAppStore';

export function ScoreboardPanel() {
  const totalItems = useAppStore((s) => s.totalItems);

  // De eigen rij gebruikt het actuele aantal uit de store, daarna opnieuw sorteren.
  const ranked = leaderboard
    .map((entry) => (entry.isUser ? { ...entry, items: totalItems } : entry))
    .sort((a, b) => b.items - a.items);

  return (
    <Card as="section" aria-labelledby="scoreboard-heading">
      <h2 id="scoreboard-heading" className="text-lg font-bold text-primary">
        Ranglijst
      </h2>
      <p className="text-small text-muted">Aantal ingeleverde verpakkingen.</p>
      <ol className="mt-3 flex flex-col divide-y divide-line">
        {ranked.map((entry, index) => (
          <li
            key={entry.id}
            className={cn(
              'flex min-h-11 items-center gap-3 py-2',
              entry.isUser && 'rounded-button bg-primary-600/10 px-2',
            )}
            aria-current={entry.isUser ? 'true' : undefined}
          >
            <span className="w-8 shrink-0 text-center font-bold text-primary tabular-nums">
              {index + 1}
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <span className="truncate font-semibold text-ink">{entry.name}</span>
              {entry.isUser && <Chip tone="info">Jij</Chip>}
            </span>
            <span className="shrink-0 text-small text-muted tabular-nums">
              {entry.items} verpakkingen
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
