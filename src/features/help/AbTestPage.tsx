import { FlaskConical } from 'lucide-react';
import { Button, Group, SectionTitle, useToast } from '../../components/ui';
import { cn } from '../../lib/cn';
import { AB_ORDER, AB_TESTS, useAbTest, type Variant } from '../../store/useAbTest';

/** Alleen voor het testteam: kies per onderdeel versie A of B. */
export default function AbTestPage() {
  const variants = useAbTest((s) => s.variants);
  const setVariant = useAbTest((s) => s.setVariant);
  const setAll = useAbTest((s) => s.setAll);
  const toast = useToast();
  const code = AB_ORDER.map((t) => variants[t]).join('');

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
          <FlaskConical size={20} aria-hidden /> Alleen voor het testteam
        </p>
        <p className="text-[15px] text-muted">
          Kies per onderdeel welke versie de testpersoon ziet. De keuze blijft bewaard op dit toestel, ook na "Demo
          resetten". Huidige versie: <strong className="font-semibold text-ink tabular-nums">{code}</strong>.
        </p>
      </section>

      <div className="grid grid-cols-2 gap-3">
        {(['A', 'B'] as const).map((v) => (
          <Button
            key={v}
            variant="secondary"
            onClick={() => {
              setAll(v);
              toast(`Alles staat op versie ${v}`);
            }}
          >
            Alles op {v}
          </Button>
        ))}
      </div>

      {AB_ORDER.map((test) => {
        const info = AB_TESTS[test];
        return (
          <section key={test} className="flex flex-col gap-3" aria-labelledby={`ab-${test}`}>
            <SectionTitle>
              <span id={`ab-${test}`}>{info.title}</span>
            </SectionTitle>
            <Group as="div" padded={false} role="radiogroup" aria-labelledby={`ab-${test}`}>
              {(['A', 'B'] as Variant[]).map((v) => {
                const selected = variants[test] === v;
                return (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setVariant(test, v)}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-line p-4 text-left last:border-b-0',
                      'transition-colors duration-150 hover:bg-fill-2/60',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full text-[17px] font-bold',
                        selected ? 'bg-accent-700 text-white' : 'bg-fill-2 text-muted',
                      )}
                    >
                      {v}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[17px] font-semibold text-ink">Versie {v}</span>
                      <span className="text-[15px] text-muted">{info[v]}</span>
                    </span>
                  </button>
                );
              })}
            </Group>
          </section>
        );
      })}

      <p className="text-[15px] text-muted">
        Tip: met een link stel je het snel in. <span className="whitespace-nowrap tabular-nums">?versie=A</span> of{' '}
        <span className="whitespace-nowrap tabular-nums">?versie=B</span> zet alles; <span className="whitespace-nowrap tabular-nums">?versie=ABA</span>{' '}
        zet spaardoelen, shop en review apart.
      </p>
    </div>
  );
}
