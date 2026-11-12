import { RotateCcw } from 'lucide-react';
import { Button, PageHeader, useToast } from '../../components/ui';
import { useAppStore } from '../../store/useAppStore';

/** Placeholder (T0). T6 vervangt de inhoud; behoud de default export en de knop "Demo resetten". */
export default function HelpPage() {
  const resetDemo = useAppStore((s) => s.resetDemo);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Hulp" description="Deze pagina wordt nog gebouwd." />
      <Button
        variant="secondary"
        icon={<RotateCcw size={20} aria-hidden />}
        onClick={() => {
          resetDemo();
          toast('Demo is teruggezet naar de startdata.');
        }}
      >
        Demo resetten
      </Button>
    </div>
  );
}
