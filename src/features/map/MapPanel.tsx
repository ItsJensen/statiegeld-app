import { ChevronDown, ChevronUp, MapPinOff } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { connectPath } from '../../app/routes';
import { Button, CrowdChip, Group, ListRow, StatusChip } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatDistance, statusLabel } from '../../lib/format';
import type { Location, MachineStatus } from '../../types';

export interface MapItem {
  location: Location;
  km: number;
}

interface MapPanelProps {
  /** Zichtbare locaties (volgt het filter), gesorteerd op afstand */
  items: MapItem[];
  /** De geselecteerde of dichtstbijzijnde werkende locatie */
  current: MapItem | null;
  expanded: boolean;
  onToggle: () => void;
  onPick: (id: string) => void;
  onDetails: (id: string) => void;
  onShowAll: () => void;
}

const BLOCKED_HINT: Record<Exclude<MachineStatus, 'working'>, string> = {
  defect: 'Defect: hier inleveren kan nu niet. Kies een werkende automaat.',
  full: 'Vol: deze automaat neemt tijdelijk niets aan. Kies een andere.',
};

function countLabel(count: number): string {
  if (count === 0) return 'Geen automaten in de buurt';
  return count === 1 ? '1 automaat in de buurt' : `${count} automaten in de buurt`;
}

/**
 * Paneel onderaan de kaart (boven de navigatiebalk). Niet-modaal: de kaart blijft bedienbaar.
 * Ingeklapt: greep, aantal en één rij. Uitgeklapt (60% van het scherm): de hele lijst.
 */
export function MapPanel({ items, current, expanded, onToggle, onPick, onDetails, onShowAll }: MapPanelProps) {
  const summaryRef = useRef<HTMLDivElement>(null);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const listId = useId();
  const empty = items.length === 0;

  // Bij het inklappen blijft de lijst zichtbaar tot de hoogte-animatie klaar is, anders
  // verdwijnt hij direct terwijl het paneel nog krimpt (zichtbare sprong).
  const [listMounted, setListMounted] = useState(expanded);
  if (expanded && !listMounted) setListMounted(true);
  useEffect(() => {
    if (expanded) return;
    const timer = window.setTimeout(() => setListMounted(false), 240);
    return () => window.clearTimeout(timer);
  }, [expanded]);
  const showList = expanded || listMounted;

  // De ingeklapte hoogte is de natuurlijke hoogte van de samenvatting; die meten we zodat
  // het paneel er netjes naartoe en vanaf kan schuiven (height-transitie).
  useEffect(() => {
    const el = summaryRef.current;
    if (!el || expanded) return;
    const measure = () => setCollapsedHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded]);

  const height = expanded ? '60dvh' : collapsedHeight != null ? `${collapsedHeight}px` : 'auto';

  const header = (
    <>
      <span aria-hidden className="mx-auto mt-2 block h-[5px] w-9 rounded-full bg-fill-2" />
      <span className="flex min-h-11 items-center justify-between gap-3 px-1">
        <span className="text-[15px] font-semibold text-muted">{countLabel(items.length)}</span>
        {!empty && (
          <span className="flex items-center gap-1 text-[15px] font-semibold text-accent-700">
            Lijst
            {expanded ? <ChevronDown size={18} aria-hidden /> : <ChevronUp size={18} aria-hidden />}
          </span>
        )}
      </span>
    </>
  );

  return (
    <section
      aria-label="Automaten in de buurt"
      data-map-panel
      style={{ height, maxHeight: 'calc(100dvh - var(--nav-h) - 8px - 150px)' }}
      className="pointer-events-auto flex flex-col overflow-hidden rounded-sheet bg-surface shadow-float transition-[height] duration-(--duration-base) ease-(--ease-soft)"
    >
      <div ref={summaryRef} data-map-panel-summary className="shrink-0">
        {empty ? (
          <div className="px-4">{header}</div>
        ) : (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={showList ? listId : undefined}
            onClick={onToggle}
            className="block w-full rounded-t-sheet px-3 text-left"
          >
            {header}
          </button>
        )}

        {!expanded && (
          <div className="px-4 pb-4">
            {current ? <CurrentRow item={current} onDetails={onDetails} /> : <EmptyBlock onShowAll={onShowAll} />}
          </div>
        )}
      </div>

      {showList && (
        <div id={listId} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3">
          <Group as="ul" padded={false}>
            {items.map(({ location, km }) => (
              <ListRow
                as="li"
                key={location.id}
                onClick={() => onPick(location.id)}
                title={location.name}
                subtitle={formatDistance(km)}
                aria-label={`${location.name}, ${statusLabel(location.status)}, ${formatDistance(km)}`}
              >
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <StatusChip status={location.status} />
                  <CrowdChip crowd={location.crowd} />
                </span>
              </ListRow>
            ))}
          </Group>
        </div>
      )}
    </section>
  );
}

function CurrentRow({ item, onDetails }: { item: MapItem; onDetails: (id: string) => void }) {
  const { location, km } = item;
  const reasonId = useId();
  const canDeposit = location.status === 'working';
  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-[17px] leading-snug font-semibold text-ink">{location.name}</p>
          <p className="shrink-0 text-[15px] text-muted tabular-nums">{formatDistance(km)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status={location.status} />
          <CrowdChip crowd={location.crowd} />
        </div>
        {!canDeposit && (
          <p
            id={reasonId}
            className={cn('text-[15px] leading-snug', location.status === 'full' ? 'text-warn-700' : 'text-danger-700')}
          >
            {BLOCKED_HINT[location.status as Exclude<MachineStatus, 'working'>]}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        {canDeposit ? (
          <Button variant="accent" className="min-w-0 flex-1" to={connectPath(location.id)}>
            Hier inleveren
          </Button>
        ) : (
          <Button variant="accent" className="min-w-0 flex-1" disabled aria-describedby={reasonId}>
            Hier inleveren
          </Button>
        )}
        <Button variant="secondary" onClick={() => onDetails(location.id)} aria-haspopup="dialog">
          Details
        </Button>
      </div>
    </div>
  );
}

function EmptyBlock({ onShowAll }: { onShowAll: () => void }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 pt-1 pb-1 text-center">
      <div className="mb-1 flex size-12 items-center justify-center rounded-full bg-fill text-muted">
        <MapPinOff size={24} aria-hidden />
      </div>
      <h2 className="text-[17px]">Geen locaties gevonden</h2>
      <p className="text-[15px] text-muted">Met dit filter is er nu geen automaat beschikbaar.</p>
      <Button variant="secondary" className="mt-3" onClick={onShowAll}>
        Toon alle locaties
      </Button>
    </div>
  );
}
