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

export interface RouteMeta {
  /** Titel in de header van de AppShell */
  title: string;
  /** Indien gezet: toont een terugknop in de header naar dit pad */
  back?: string;
}

/** Header-titel en terugknop per route. */
export const ROUTE_META: Record<string, RouteMeta> = {
  [ROUTES.home]: { title: 'Statiegeld' },
  [ROUTES.map]: { title: 'Kaart' },
  [ROUTES.connect]: { title: 'Koppelen', back: ROUTES.map },
  [ROUTES.deposit]: { title: 'Inleveren' },
  [ROUTES.depositDone]: { title: 'Bijgeschreven' },
  [ROUTES.wallet]: { title: 'Saldo' },
  [ROUTES.donate]: { title: 'Doneren', back: ROUTES.wallet },
  [ROUTES.payout]: { title: 'Uitbetalen', back: ROUTES.wallet },
  [ROUTES.goal]: { title: 'Spaardoel', back: ROUTES.wallet },
  [ROUTES.stats]: { title: 'Statistieken', back: ROUTES.home },
  [ROUTES.rewards]: { title: 'Beloningen' },
  [ROUTES.help]: { title: 'Hulp', back: ROUTES.home },
};
