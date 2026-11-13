import { SearchX } from 'lucide-react';
import { Button, EmptyState } from '../components/ui';
import { ROUTES } from './routes';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={<SearchX size={40} aria-hidden />}
      title="Pagina niet gevonden"
      description="Deze pagina bestaat niet (meer). Ga terug naar het beginscherm."
      action={
        <Button variant="accent" to={ROUTES.home}>
          Naar home
        </Button>
      }
    />
  );
}
