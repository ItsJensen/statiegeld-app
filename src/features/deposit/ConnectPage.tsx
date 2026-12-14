import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck, MapPin, QrCode, Shuffle } from 'lucide-react';
import { Button, CrowdChip, EmptyState, StatusChip, useToast } from '../../components/ui';
import { ROUTES } from '../../app/routes';
import { useLocations } from '../../data/useLocations';
import { useEffectivePosition } from '../../lib/userPosition';
import { cn } from '../../lib/cn';
import { distanceKm, formatDistance } from '../../lib/format';
import { useDepositSession } from './depositSession';

type ScanPhase = 'idle' | 'scanning' | 'connected';

const SCAN_MS = 1500;
const REDIRECT_MS = 1600;

/** Hoek-streepjes van het QR-kader. */
function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn('absolute h-8 w-8 border-current', className)} />;
}

export default function ConnectPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const locations = useLocations();
  const userPos = useEffectivePosition();
  const startSession = useDepositSession((s) => s.startSession);

  const [phase, setPhase] = useState<ScanPhase>('idle');

  // Echt: de QR-code op de automaat bevat het automaatnummer, dus de app weet na het scannen
  // zelf bij welke automaat en locatie je staat. Demo: we doen alsof je voor de dichtstbijzijnde
  // werkende automaat staat; met "Andere automaat" kies je een volgende om te testen.
  const working = useMemo(
    () =>
      locations
        .filter((l) => l.status === 'working')
        .sort((a, b) => distanceKm(userPos, a) - distanceKm(userPos, b))
        .slice(0, 10),
    [locations, userPos],
  );
  const [demoIndex, setDemoIndex] = useState(0);
  const target = working.length > 0 ? working[demoIndex % working.length] : null;

  useEffect(() => {
    if (!target) return;
    if (phase === 'scanning') {
      const t = window.setTimeout(() => setPhase('connected'), SCAN_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === 'connected') {
      const t = window.setTimeout(() => {
        startSession({ id: target.id, name: target.name });
        navigate(ROUTES.deposit, { replace: true });
      }, REDIRECT_MS);
      return () => window.clearTimeout(t);
    }
  }, [phase, target, startSession, navigate]);

  if (!target) {
    return (
      <EmptyState
        icon={<MapPin aria-hidden="true" />}
        title="Geen werkende automaat gevonden"
        description="Alle automaten zijn nu defect of vol. Probeer het later opnieuw of bekijk de kaart."
        action={
          <Button to={ROUTES.map} variant="secondary">
            Naar de kaart
          </Button>
        }
      />
    );
  }

  const distance = formatDistance(distanceKm(userPos, target));
  const busy = phase !== 'idle';

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative flex h-[min(320px,38dvh)] items-center justify-center overflow-hidden rounded-sheet bg-ink text-white"
        role="img"
        aria-label="Gesimuleerd camerabeeld met een kader voor de QR-code op de automaat"
      >
        <div
          className={cn(
            'relative mb-8 size-32',
            phase === 'scanning' && 'motion-safe:animate-pulse',
            phase === 'connected' && 'text-accent',
          )}
        >
          <Corner className="left-0 top-0 rounded-tl-lg border-l-4 border-t-4" />
          <Corner className="right-0 top-0 rounded-tr-lg border-r-4 border-t-4" />
          <Corner className="bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4" />
          <Corner className="bottom-0 right-0 rounded-br-lg border-b-4 border-r-4" />
          <div className="flex h-full items-center justify-center">
            {phase === 'connected' ? (
              <CircleCheck aria-hidden="true" className="size-14 text-accent" />
            ) : (
              <QrCode aria-hidden="true" className="size-14 text-white/40" />
            )}
          </div>
        </div>
        <p className="absolute inset-x-0 bottom-4 px-4 text-center text-[15px] text-white/80">
          Richt je camera op de QR-code op de automaat
        </p>
      </div>

      {phase === 'connected' ? (
        <section aria-labelledby="target-title" className="flex flex-col gap-1">
          <p className="text-[15px] text-muted">Herkend aan de QR-code</p>
          <h2 id="target-title">{target.name}</h2>
          <p className="text-[15px] text-muted">
            {target.address} · {distance}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusChip status={target.status} />
            <CrowdChip crowd={target.crowd} />
          </div>
        </section>
      ) : (
        <p className="text-[15px] text-muted">
          Je hoeft geen automaat te kiezen: de app leest uit de QR-code bij welke automaat je staat.
        </p>
      )}

      <div role="status" aria-live="polite" className="min-h-6 text-center">
        {phase === 'scanning' && <p className="text-[15px] text-muted">Bezig met scannen…</p>}
        {phase === 'connected' && (
          <p className="text-[15px] font-semibold text-accent-700">Verbonden met {target.name}</p>
        )}
      </div>

      <Button
        variant="accent"
        size="lg"
        fullWidth
        icon={<QrCode aria-hidden="true" />}
        disabled={busy}
        onClick={() => setPhase('scanning')}
      >
        Simuleer scan
      </Button>

      <div className="flex flex-col gap-2 rounded-group bg-fill p-4">
        <p className="text-[13px] font-semibold tracking-wide text-muted">Alleen in de demo</p>
        <p className="text-[15px] text-ink">
          Je scant nu de automaat van <strong className="font-semibold">{target.name}</strong> ({distance}).
        </p>
        <Button
          variant="surface"
          size="sm"
          icon={<Shuffle size={18} aria-hidden="true" />}
          disabled={busy || working.length < 2}
          onClick={() => setDemoIndex((i) => i + 1)}
          className="self-start"
        >
          Andere automaat
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() =>
            toast('Bon scannen werkt niet in deze demo. Gebruik de knop Simuleer scan.', {
              tone: 'info',
            })
          }
        >
          Geen QR? Scan je bon
        </Button>
      </div>
    </div>
  );
}
