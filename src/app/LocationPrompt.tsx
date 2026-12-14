import { MapPin } from 'lucide-react';
import { Button, Sheet } from '../components/ui';
import { useUserPosition } from '../lib/userPosition';
import { useDataMode } from '../store/useDataMode';

/**
 * Pop-up bij het eerste opstarten: mag de app je locatie gebruiken?
 * Pas na "Locatie delen" vraagt de browser zelf om toestemming. Bij "Niet nu" toont de app
 * Utrecht centrum; via "Mijn locatie" op de kaart kun je later alsnog delen.
 */
export function LocationPrompt() {
  const asked = useUserPosition((s) => s.asked);
  const consent = useUserPosition((s) => s.consent);
  const markAsked = useUserPosition((s) => s.markAsked);
  const request = useUserPosition((s) => s.request);

  const test = useDataMode((s) => s.mode === 'test');
  const open = !test && !asked && !consent;

  return (
    <Sheet open={open} onClose={markAsked} title="Inleverpunten bij jou in de buurt">
      <div className="flex flex-col gap-5">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent-700">
          <MapPin size={28} aria-hidden />
        </span>
        <p className="text-[17px] leading-snug text-ink">
          Mag de app je locatie gebruiken? Dan zie je meteen de dichtstbijzijnde statiegeldautomaat en hoe ver
          het lopen is.
        </p>
        <p className="text-[15px] leading-snug text-muted">
          Je locatie blijft op je telefoon en wordt niet opgeslagen of gedeeld. Je kunt dit later altijd aanzetten
          via Mijn locatie op de kaart.
        </p>
        <div className="flex flex-col gap-2">
          <Button
            variant="accent"
            size="lg"
            fullWidth
            onClick={() => {
              markAsked();
              request();
            }}
          >
            Locatie delen
          </Button>
          <Button variant="ghost" fullWidth onClick={markAsked}>
            Niet nu
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
