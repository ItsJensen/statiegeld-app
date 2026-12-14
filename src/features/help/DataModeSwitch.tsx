import { MapPinned, Radio } from 'lucide-react';
import { Group, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { useUserPosition } from '../../lib/userPosition';
import { useDataMode, type DataMode } from '../../store/useDataMode';

const OPTIONS: { mode: DataMode; title: string; text: string; icon: typeof Radio }[] = [
  {
    mode: 'live',
    title: 'Live data en locatie',
    text: 'Alle 4.714 echte inleverpunten van Statiegeld Nederland, en je eigen locatie.',
    icon: Radio,
  },
  {
    mode: 'test',
    title: 'Testversie (vast)',
    text: '8 vaste automaten in Utrecht en een vaste locatie. Iedere testpersoon ziet hetzelfde.',
    icon: MapPinned,
  },
];

/** Keuze tussen echte kaartgegevens en de vaste testopstelling. */
export function DataModeSwitch() {
  const mode = useDataMode((s) => s.mode);
  const setMode = useDataMode((s) => s.setMode);
  const toast = useToast();

  const choose = (next: DataMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === 'live') {
      const pos = useUserPosition.getState();
      if (pos.status === 'idle' || pos.status === 'denied') pos.request();
    }
    toast(next === 'live' ? 'Live data en locatie staan aan' : 'Testversie staat aan: 8 vaste automaten');
  };

  return (
    <section aria-labelledby="datamode-title" className="flex flex-col gap-3">
      <h2 id="datamode-title" className="text-[17px] font-semibold tracking-normal">
        Kaartgegevens
      </h2>
      <Group as="div" padded={false} role="radiogroup" aria-labelledby="datamode-title">
        {OPTIONS.map(({ mode: m, title, text, icon: Icon }) => {
          const selected = mode === m;
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(m)}
              className="flex w-full items-start gap-3 border-b border-line p-4 text-left transition-colors duration-150 last:border-b-0 hover:bg-fill-2/60"
            >
              <span
                aria-hidden
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full',
                  selected ? 'bg-accent-700 text-white' : 'bg-fill-2 text-muted',
                )}
              >
                <Icon size={18} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[17px] font-semibold text-ink">{title}</span>
                <span className="text-[15px] text-muted">{text}</span>
              </span>
            </button>
          );
        })}
      </Group>
      <p className="text-[13px] text-muted">
        Snel instellen met een link: <span className="tabular-nums">?data=test</span> of{' '}
        <span className="tabular-nums">?data=live</span>.
      </p>
    </section>
  );
}
