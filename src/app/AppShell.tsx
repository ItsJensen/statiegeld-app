import { ChevronLeft, CircleHelp, House, Map, QrCode, Trophy, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { IconButton } from '../components/ui';
import { useInleverpunten } from '../data/inleverpunten';
import { cn } from '../lib/cn';
import { useUserPosition } from '../lib/userPosition';
import { LocationPrompt } from './LocationPrompt';
import { useDataMode } from '../store/useDataMode';
import { NOT_FOUND_META, ROUTE_META, ROUTES, type RouteLayout } from './routes';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const LEFT_ITEMS: NavItem[] = [
  { to: ROUTES.home, label: 'Home', icon: House, end: true },
  { to: ROUTES.map, label: 'Kaart', icon: Map },
];
const RIGHT_ITEMS: NavItem[] = [
  { to: ROUTES.wallet, label: 'Saldo', icon: Wallet },
  { to: ROUTES.rewards, label: 'Beloningen', icon: Trophy },
];

function NavTab({ to, label, icon: Icon, end }: NavItem) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex h-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-none font-semibold transition-colors duration-150',
          isActive ? 'text-accent-700' : 'text-muted hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={24} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

/** De pagina scrolt binnen <main> (niet het hele venster), dus reset de scrollpositie daar. */
function ScrollToTop({ target }: { target: RefObject<HTMLElement | null> }) {
  const { pathname } = useLocation();
  useEffect(() => {
    target.current?.scrollTo(0, 0);
  }, [pathname, target]);
  return null;
}

/**
 * Scrollende inhoud krijgt onderaan `--nav-h` + 40 px, zodat niets achter de zwevende
 * navigatiebalk blijft hangen. Immersive: geen padding, de inhoud vult het hele scherm.
 */
const MAIN_CLASS: Record<RouteLayout, string> = {
  root: 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(var(--nav-h)+40px)]',
  sub: 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(var(--nav-h)+40px)]',
  immersive: 'absolute inset-0 overflow-y-auto overscroll-contain',
};

export default function AppShell() {
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname] ?? NOT_FOUND_META;
  const { layout } = meta;
  const depositActive = pathname.startsWith('/inleveren');
  const mainRef = useRef<HTMLElement>(null);

  // Bij het openen: inleverpunten laden en de echte locatie opvragen (de browser vraagt eenmalig toestemming).
  useEffect(() => {
    useInleverpunten.getState().load();
    // Eerder toestemming gegeven: direct de locatie ophalen. Anders vraagt de pop-up het eerst.
    const pos = useUserPosition.getState();
    if (pos.consent && pos.status === 'idle' && useDataMode.getState().mode === 'live') pos.request();
  }, []);

  // Elke route krijgt een eigen documenttitel (WCAG 2.4.2).
  useEffect(() => {
    document.title = meta.title === 'Statiegeld' ? 'Statiegeld' : `${meta.title} - Statiegeld`;
  }, [meta.title]);

  return (
    <div className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-clip bg-bg">
      <ScrollToTop target={mainRef} />
      <LocationPrompt />

      {layout === 'sub' && (
        <header className="grid h-[calc(52px+env(safe-area-inset-top))] shrink-0 grid-cols-[44px_1fr_44px] items-center gap-2 px-5 pt-[env(safe-area-inset-top)]">
          {meta.back ? (
            <IconButton to={meta.back} aria-label="Terug">
              <ChevronLeft size={24} aria-hidden />
            </IconButton>
          ) : (
            <span aria-hidden />
          )}
          <h1 className="truncate text-center text-[17px] leading-tight font-semibold tracking-normal">
            {meta.title}
          </h1>
          <span aria-hidden />
        </header>
      )}

      <main ref={mainRef} className={MAIN_CLASS[layout]}>
        {layout === 'root' && (
          <div className="mb-6 flex min-h-11 items-center justify-between gap-3">
            <h1 className="min-w-0 truncate">{meta.title}</h1>
            <IconButton to={ROUTES.help} aria-label="Hulp">
              <CircleHelp size={22} aria-hidden />
            </IconButton>
          </div>
        )}
        {layout === 'immersive' && <h1 className="sr-only">{meta.title}</h1>}
        <Outlet />
      </main>

      <nav
        aria-label="Hoofdmenu"
        className="absolute inset-x-3 bottom-(--nav-gap) z-(--z-nav) h-(--nav-bar-h) rounded-full bg-surface/88 shadow-float backdrop-blur-[20px]"
      >
        <div className="grid h-full grid-cols-[1fr_1fr_72px_1fr_1fr] items-center px-1">
          {LEFT_ITEMS.map((item) => (
            <NavTab key={item.to} {...item} />
          ))}

          <NavLink
            to={ROUTES.connect}
            aria-label="Inleveren"
            title="Inleveren"
            className={cn(
              'mx-auto flex size-14 items-center justify-center rounded-full text-white transition-[background-color,transform] duration-150 ease-(--ease-soft) active:scale-[0.96]',
              depositActive ? 'bg-accent-700' : 'bg-accent hover:bg-accent-700',
            )}
          >
            <QrCode size={26} aria-hidden />
          </NavLink>

          {RIGHT_ITEMS.map((item) => (
            <NavTab key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}
