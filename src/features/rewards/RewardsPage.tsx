import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { BigNumber } from '../../components/ui';
import { cn } from '../../lib/cn';
import { useAppStore } from '../../store/useAppStore';
import { RewardList } from './RewardList';
import { ScoreboardPanel } from './ScoreboardPanel';

type TabId = 'scoreboard' | 'rewards' | 'shop';

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'scoreboard', label: 'Scoreboard' },
  { id: 'rewards', label: 'Beloningen' },
  { id: 'shop', label: 'Shop' },
];

export default function RewardsPage() {
  const points = useAppStore((s) => s.points);
  const [selected, setSelected] = useState<TabId>('scoreboard');
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.id === selected);
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextId = TABS[nextIndex].id;
    setSelected(nextId);
    tabRefs.current[nextId]?.focus();
  }

  return (
    <div className="flex flex-col gap-8">
      <section aria-label="Puntensaldo" className="flex flex-col gap-2">
        <div aria-live="polite">
          <BigNumber>{points.toLocaleString('nl-NL')}</BigNumber>
          <p className="text-muted">punten</p>
        </div>
        <p className="text-[15px] text-muted">Je krijgt 1 punt per 5 cent statiegeld. Een blikje van € 0,15 is dus 3 punten.</p>
      </section>

      <div className="flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Onderdelen van beloningen"
          onKeyDown={handleTabKeyDown}
          className="grid grid-cols-3 gap-1 rounded-button bg-fill p-1"
        >
          {TABS.map((tab) => {
            const isSelected = tab.id === selected;
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[tab.id] = element;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelected(tab.id)}
                className={cn(
                  'min-h-11 rounded-button px-2 text-[15px] font-semibold transition-colors duration-150 ease-out',
                  isSelected ? 'bg-ink text-white' : 'text-muted hover:text-ink',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel-${selected}`}
          aria-labelledby={`${baseId}-tab-${selected}`}
          tabIndex={0}
        >
          {selected === 'scoreboard' && <ScoreboardPanel />}
          {selected === 'rewards' && <RewardList mode="store" />}
          {selected === 'shop' && <RewardList mode="shop" />}
        </div>
      </div>
    </div>
  );
}
