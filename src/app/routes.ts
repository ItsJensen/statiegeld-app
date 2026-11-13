/** Alle paden van de app op één plek. Gebruik deze constanten in <Link to=...> en navigate(). */
export const ROUTES = {
  home: '/',
  map: '/kaart',
  connect: '/inleveren/koppelen',
  deposit: '/inleveren/bezig',
  depositDone: '/inleveren/klaar',
  wallet: '/saldo',
  donate: '/saldo/doneren',
  payout: '/saldo/uitbetalen',
  goal: '/saldo/spaardoel',
  stats: '/statistieken',
  rewards: '/beloningen',
  help: '/hulp',
} as const;

/** Pad naar Koppelen, optioneel met een voorgekozen locatie: /inleveren/koppelen?loc=<id> */
export function connectPath(locationId?: string): string {
  return locationId ? `${ROUTES.connect}?loc=${encodeURIComponent(locationId)}` : ROUTES.connect;
}

/**
 * Paginatype (zie DESIGN.md hoofdstuk 5):
 * - `root`: grote titel (h1) bovenaan de scrollende inhoud, rechts een hulpknop.
 * - `sub`: transparante balk met terugknop en gecentreerde titel (h1).
 * - `immersive`: geen balk en geen padding; de inhoud vult het hele scherm (h1 sr-only).
 */
export type RouteLayout = 'root' | 'sub' | 'immersive';

export interface RouteMeta {
  /** Titel van de pagina (h1 in de shell, en de documenttitel) */
  title: string;
  /** Paginatype, bepaalt hoe de AppShell de bovenkant en de padding opbouwt */
  layout: RouteLayout;
  /** Indien gezet: toont een terugknop (bij `sub`) naar dit pad */
  back?: string;
}

/** Titel, paginatype en terugknop per route. */
export const ROUTE_META: Record<string, RouteMeta> = {
  [ROUTES.home]: { title: 'Statiegeld', layout: 'root' },
  [ROUTES.map]: { title: 'Kaart', layout: 'immersive' },
  [ROUTES.connect]: { title: 'Koppelen', layout: 'sub', back: ROUTES.map },
  [ROUTES.deposit]: { title: 'Inleveren', layout: 'sub' },
  [ROUTES.depositDone]: { title: 'Bijgeschreven', layout: 'sub' },
  [ROUTES.wallet]: { title: 'Saldo', layout: 'root' },
  [ROUTES.donate]: { title: 'Doneren', layout: 'sub', back: ROUTES.wallet },
  [ROUTES.payout]: { title: 'Uitbetalen', layout: 'sub', back: ROUTES.wallet },
  [ROUTES.goal]: { title: 'Spaardoel', layout: 'sub', back: ROUTES.wallet },
  [ROUTES.stats]: { title: 'Statistieken', layout: 'sub', back: ROUTES.home },
  [ROUTES.rewards]: { title: 'Beloningen', layout: 'root' },
  [ROUTES.help]: { title: 'Hulp', layout: 'sub', back: ROUTES.home },
};

/** Meta voor onbekende paden (de 404-pagina). */
export const NOT_FOUND_META: RouteMeta = { title: 'Niet gevonden', layout: 'sub', back: ROUTES.home };
