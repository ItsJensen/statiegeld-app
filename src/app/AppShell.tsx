import { ArrowLeft, CircleHelp, House, Map, QrCode, Trophy, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '../lib/cn';
import { ROUTE_META, ROUTES } from './routes';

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
          'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold transition-colors duration-150',
          isActive ? 'text-primary-600' : 'text-muted hover:text-primary',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={24} strokeWidth={isActive ? 2.5 : 2} aria-hidden />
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

export default function AppShell() {
  const { pathname } = useLocation();
  const meta = ROUTE_META[pathname] ?? { title: 'Statiegeld' };
  const depositActive = pathname.startsWith('/inleveren');
  const mainRef = useRef<HTMLElement>(null);

  // Elke route krijgt een eigen documenttitel (WCAG 2.4.2).
  useEffect(() => {
    document.title = meta.title === 'Statiegeld' ? 'Statiegeld' : `${meta.title} - Statiegeld`;
  }, [meta.title]);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden border-x border-line bg-bg">
      <ScrollToTop target={mainRef} />

      <header className="z-30 flex shrink-0 items-center gap-1 bg-primary px-2 pt-[env(safe-area-inset-top)] text-white">
        <div className="flex size-11 shrink-0 items-center justify-center">
          {meta.back && (
            <Link
              to={meta.back}
              aria-label="Terug"
              className="flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10"
            >
              <ArrowLeft size={24} aria-hidden />
            </Link>
          )}
        </div>
        <h1 className="min-w-0 flex-1 truncate py-3 text-center text-[18px] font-bold text-white">{meta.title}</h1>
        <Link
          to={ROUTES.help}
          aria-label="Hulp"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10"
        >
          <CircleHelp size={24} aria-hidden />
        </Link>
      </header>

      <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-6">
        <Outlet />
      </main>

      <nav
        aria-label="Hoofdmenu"
        className="relative z-30 shrink-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex h-(--nav-h) items-stretch">
          {LEFT_ITEMS.map((item) => (
            <NavTab key={item.to} {...item} />
          ))}

          <div className="flex flex-1 justify-center">
            <NavLink
              to={ROUTES.connect}
              className="-mt-5 flex min-w-16 flex-col items-center gap-0.5 text-[12px] font-bold text-accent-700"
              aria-label="Inleveren"
            >
              <span
                className={cn(
                  'flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-[0_4px_12px_rgba(46,158,107,0.4)] ring-4 ring-surface transition-colors duration-150',
                  depositActive && 'bg-accent-700',
                )}
              >
                <QrCode size={28} aria-hidden />
              </span>
              <span aria-hidden>Inleveren</span>
            </NavLink>
          </div>

          {RIGHT_ITEMS.map((item) => (
            <NavTab key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}
