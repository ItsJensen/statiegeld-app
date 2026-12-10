import { Chip, Group, ListRow } from '../../components/ui';
import { leaderboard } from '../../data/leaderboard';
import { useAppStore } from '../../store/useAppStore';

export function ScoreboardPanel() {
  const totalItems = useAppStore((s) => s.totalItems);
  const userName = useAppStore((s) => s.userName);

  // De eigen rij gebruikt het actuele aantal uit de store, daarna opnieuw sorteren.
  const ranked = leaderboard
    .map((entry) => (entry.isUser ? { ...entry, name: userName, items: totalItems } : entry))
    .sort((a, b) => b.items - a.items);

  return (
    <section aria-label="Ranglijst" className="flex flex-col gap-3">
      <p className="text-[15px] text-muted">Aantal ingeleverde verpakkingen.</p>
      <Group as="ol" padded={false}>
        {ranked.map((entry, index) => (
          <ListRow
            key={entry.id}
            as="li"
            current={entry.isUser}
            icon={
              <span aria-hidden="true" className="text-[15px] font-bold tabular-nums">
                {index + 1}
              </span>
            }
            title={
              <>
                <span className="sr-only">Nummer {index + 1}: </span>
                <span className={entry.isUser ? 'font-bold' : undefined}>{entry.name}</span>
              </>
            }
            value={
              <>
                {entry.items}
                <span className="sr-only"> verpakkingen</span>
              </>
            }
            children={entry.isUser ? <Chip tone="info">Jij</Chip> : undefined}
          />
        ))}
      </Group>
    </section>
  );
}
