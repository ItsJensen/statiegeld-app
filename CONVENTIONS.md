# Conventies voor feature-agents

Lees dit bestand in plaats van de hele repo te doorzoeken. UI-teksten in het Nederlands, code, bestandsnamen en variabelen in het Engels. Geen extra dependencies, geen unit tests.

## Regels

- Wijzig alleen bestanden in je eigen map `src/features/<naam>/`. Gedeeld (alleen lezen): `src/app/`, `src/components/ui/`, `src/data/`, `src/store/`, `src/types/`, `src/styles/`, `src/lib/`. Mist er iets, meld het in je eindrapport en los het lokaal op in je eigen map.
- Je pagina is een bestaand bestand met een **default export** (bv. `src/features/map/MapPage.tsx`). Vervang de inhoud, behoud bestandsnaam en default export. Extra bestanden (bv. `LocationSheet.tsx`) mag je in je eigen map maken.
- Imports: `import type { ... } from '../../types'` (`verbatimModuleSyntax` staat aan, dus `import type` voor types). Geen enums of parameter properties (`erasableSyntaxOnly`).
- `bun run build` moet slagen (TypeScript strict, ongebruikte variabelen zijn een fout).

## Layout en shell

`AppShell` toont een header met de paginatitel (h1, uit `ROUTE_META` in `src/app/routes.ts`), een terugknop op subpagina's, een hulp-icoon en de bottom nav. Herhaal de titel dus niet als h1 in je pagina. `<main>` heeft al `px-4 pt-4 pb-6`; je pagina hoeft alleen de inhoud te leveren (bv. `<div className="flex flex-col gap-4">`). Max-breedte is 430 px. Wil je een vaste balk onderaan: `sticky bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom))]` boven de nav, of gebruik gewoon een knop in de flow.

Paden: gebruik `ROUTES` uit `src/app/routes.ts`:

```ts
import { ROUTES, connectPath } from '../../app/routes';
// ROUTES.home '/', map '/kaart', connect '/inleveren/koppelen', deposit '/inleveren/bezig',
// depositDone '/inleveren/klaar', wallet '/saldo', donate '/saldo/doneren', payout '/saldo/uitbetalen',
// goal '/saldo/spaardoel', stats '/statistieken', rewards '/beloningen', help '/hulp'
connectPath('loc-oudegracht'); // '/inleveren/koppelen?loc=loc-oudegracht'  (connectPath() zonder id = '/inleveren/koppelen')
```

## Design tokens en Tailwind

Tokens staan in `src/styles/tokens.css` en zijn ook Tailwind-kleuren:

| Utility | Waarde | Gebruik |
|---|---|---|
| `bg-primary` / `text-primary` | `#0f4a66` | header, koppen |
| `bg-primary-600` / `text-primary-600` | `#0f5f85` | links, actieve nav, secundaire knop |
| `bg-accent` | `#2e9e6b` | hoofdactie, succes, "werkt" |
| `bg-warn` | `#e0a526` | "vol", "druk" |
| `bg-danger` | `#d9534f` | "defect", fout |
| `bg-bg` | `#f4f7f9` | pagina-achtergrond |
| `bg-surface` | `#ffffff` | vlakken |
| `text-ink` | `#1c2b33` | tekst (standaard op body) |
| `text-muted` | `#55656f` | secundaire tekst |
| `border-line` | `#d9e1e6` | randen |
| `text-accent-700`, `text-warn-700`, `text-danger-700` | `#1f7a52`, `#7a5200`, `#b03a37` | donkere varianten voor **tekst** op wit/lichte vlakken (contrast >= 4,5:1) |

Ook: `bg-accent/15` (opaciteit), `rounded-card` (14 px), `rounded-button` (12 px), `rounded-full` voor chips. Tekst op `text-accent`, `text-warn` of `text-danger` direct op wit haalt geen 4,5:1: gebruik de `-700`-varianten. Hulpklassen: `text-small` (14 px), `text-balance` (40 px vet, voor saldo). CSS-variabelen: `var(--color-primary)` enz., `--nav-h`, `--ease-soft`, `--duration-fast` (150ms), `--duration-base` (220ms). Body is 16 px; h1-h3 zijn standaard `text-primary` en vet. Geen geneste kaarten, geen verlopen, geen crème achtergrond. Status altijd met kleur én tekst. Aanraakdoelen minimaal 44 px (`min-h-11 min-w-11`). Zichtbare focus staat globaal aan (`:focus-visible`). Animaties kort (150-250 ms); `prefers-reduced-motion` wordt globaal gerespecteerd. Icoon-only knoppen krijgen een `aria-label`; decoratieve iconen `aria-hidden`.

Leaflet-CSS is al globaal geladen. Gebruik voor markers `L.divIcon` (gekleurd met `statusColor(status)`) in plaats van de standaard marker-afbeeldingen (die werken niet met de bundler zonder extra werk). De kaartcontainer heeft `z-index: 0` zodat Sheet en nav erboven blijven; geef het kaartelement zelf een expliciete hoogte.

## UI-kit (`import { ... } from '../../components/ui'`)

```ts
Button(props: {
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';   // default 'primary'; accent = hoofdactie (groen, 18px vet)
  size?: 'md' | 'lg';                                       // min-hoogte 48 / 56 px
  fullWidth?: boolean;
  icon?: ReactNode;                                         // vóór de tekst
  to?: string;                                              // rendert als <Link>; met disabled wordt het een uitgeschakelde <button>
  disabled?: boolean; onClick?, type?, aria-*, ...          // alle andere <button>-props
  className?: string; children
})
Card(props: { as?: 'div'|'section'|'article'|'li'; padded?: boolean /* default true */; className?; ...HTML-attrs })
Chip(props: { tone?: 'ok'|'warn'|'danger'|'info'|'neutral'; icon?: ReactNode; className?; children })   // statisch label
StatusChip(props: { status: MachineStatus; className? })   // Werkt / Defect / Vol, met kleur, icoon en tekst
CrowdChip(props: { crowd: Crowd; className? })             // Rustig / Normaal / Druk
ProgressBar(props: { value: number; max?: number /* default 100 */; label: string /* aria-label */; tone?: 'accent'|'primary'|'warn'; className? })
Sheet(props: { open: boolean; onClose: () => void; title: string; children })   // bottom sheet in een portal; Escape, backdrop en kruisje sluiten; rendert niets als open=false
ToastProvider({ children })                                // staat al in App.tsx
useToast(): (message: string, options?: { tone?: 'success'|'error'|'info'; duration?: number /* ms, default 3500 */ }) => void
EmptyState(props: { icon?: ReactNode; title: string; description?: string; action?: ReactNode; className? })
PageHeader(props: { title: string; description?: string; action?: ReactNode; className? })   // intro-blok (h2) bovenaan een pagina
```

Typen die ook worden geëxporteerd: `ButtonProps`, `ButtonVariant`, `ButtonSize`, `CardProps`, `ChipProps`, `ChipTone`, `ProgressBarProps`, `SheetProps`, `ShowToast`, `ToastTone`, `EmptyStateProps`, `PageHeaderProps`.

Voorbeeld:

```tsx
const toast = useToast();
<Card as="section" aria-labelledby="x">
  <ProgressBar value={balance} max={goal.targetAmount} label="Voortgang spaardoel" />
  <Button variant="accent" size="lg" fullWidth to={ROUTES.map}>Inleveren starten</Button>
</Card>
```

Filterchips (klikbaar) maak je zelf als `<button>` (min-h-11) met `rounded-full` en `aria-pressed`; `Chip` is alleen een label. `cn(...)` voor class-namen staat in `src/lib/cn.ts`.

## Types (`src/types`)

`MachineStatus`, `Crowd`, `Review`, `Location`, `Charity`, `TransactionType`, `Transaction`, `Reward`, `LeaderboardEntry`, `FaqItem`, `SavingsGoal`, exact volgens hoofdstuk 5 van het bouwplan.

**Bedragen in `Transaction.amount` zijn getekend:** positief = bijschrijving (deposit), negatief = afschrijving (donation, payout), 0 = reward (punten, geen euro's). Datums zijn ISO-strings (`new Date().toISOString()`); `Review.date` is `YYYY-MM-DD`.

## Data (`src/data/`)

```ts
// constants.ts
USER_POSITION = { lat: 52.0907, lng: 5.1214 };  DEPOSIT_PER_ITEM = 0.15;  POINTS_PER_ITEM = 5;
INITIAL_USER = { name: 'Lotte', balance: 3.4, points: 430, totalItems: 86 };  DEMO_IBAN  // nep-IBAN, alleen weergave
// locations.ts    locations: Location[]          (8 stuks: 5 working, 2 defect, 1 full; de dichtstbijzijnde is een defecte Spar, dus filter op status)
// charities.ts    charities: Charity[]           (4 stuks, 'egelopvang-zeist' = verified, 800 / 450)
// rewards.ts      rewards: Reward[]              (6 stuks, 1 sponsored; ook de bron voor de Shop-tab)
// leaderboard.ts  leaderboard: LeaderboardEntry[] (8 stuks, Lotte `isUser` op plek 4; vervang haar `items` door store.totalItems en sorteer opnieuw)
// faq.ts          faqItems: FaqItem[] (8 faq + 5 tips), faqOnly, tips
// transactions.ts initialTransactions, createInitialTransactions()
```

Lees voor **live gegevens** (locaties, doelen, saldo) altijd uit de store, niet rechtstreeks uit `data/`: de store bevat de bewaarde, gewijzigde versie. `rewards`, `leaderboard` en `faqItems` zijn statisch en lees je wel uit `data/`.

## Store (`import { useAppStore } from '../../store/useAppStore'`)

Zustand met `persist` (key `statiegeld-demo`). Gebruik selectors: `const balance = useAppStore((s) => s.balance);` (nooit het hele store-object selecteren in één call zonder `useShallow`).

State: `balance: number`, `points: number`, `totalItems: number`, `transactions: Transaction[]` (nieuwste eerst), `savingsGoal: SavingsGoal | null` (start: "Nieuwe hardloopschoenen", € 20), `redeemedRewardIds: string[]`, `locations: Location[]`, `charities: Charity[]`.

Acties (alle bedragen worden op centen afgerond; elke saldowijziging voegt een `Transaction` toe):

```ts
type ActionResult = { ok: boolean; error?: string };   // error is een Nederlandse melding voor de UI
addDeposit(items: number, amount: number, locationName: string): void
   // saldo += amount, totalItems += items, points += items * POINTS_PER_ITEM, transactie 'deposit' ("Inleveren bij <naam>"); negeert items <= 0 of amount <= 0.
   // De store voorkomt GEEN dubbele aanroepen: roep het in jouw pagina precies één keer aan.
donate(charityId: string, amount: number): ActionResult
   // weigert onbekend doel, bedrag <= 0 en bedrag > saldo; verlaagt saldo, verhoogt charity.raisedAmount, transactie 'donation' (negatief)
payout(amount: number): ActionResult
   // weigert bedrag <= 0 en bedrag > saldo; transactie 'payout' (negatief)
setSavingsGoal(goal: SavingsGoal | null): void
redeemReward(rewardId: string): ActionResult
   // weigert te weinig punten en al ingewisselde beloningen; punten -= costPoints, id in redeemedRewardIds, transactie 'reward' (bedrag 0)
addReview(locationId: string, review: { author: string; rating: 1|2|3|4|5; text: string }): void
   // id en datum worden gegenereerd; nieuwste review komt bovenaan
resetDemo(): void   // alles terug naar de startdata
```

Ook geëxporteerd: types `ActionResult`, `NewReview`, `AppState`, `AppActions`, `AppStore`. Buiten React: `useAppStore.getState()`.

## Format-helpers (`import { ... } from '../../lib/format'`)

```ts
formatEuro(value: number, options?: { signed?: boolean }): string  // 3.4 -> "€ 3,40"; -0.5 -> "-€ 0,50"; signed: 0.5 -> "+€ 0,50"
roundCents(value: number): number                                  // rond af op centen na elke berekening
formatDate(iso: string, options?: { withTime?: boolean }): string  // "12 nov 2026" / "12 nov 2026, 14:00"
formatMonthShort(iso: string): string                              // "nov" (voor staafdiagrammen)
formatDistance(km: number): string                                 // 0.45 -> "450 m"; 1.23 -> "1,2 km"
distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number   // haversine, in km
statusLabel(status: MachineStatus): string   // 'Werkt' | 'Defect' | 'Vol'
crowdLabel(crowd: Crowd): string             // 'Rustig' | 'Normaal' | 'Druk'
statusColor(status: MachineStatus): string   // hex, voor kaartmarkers
crowdColor(crowd: Crowd): string             // hex
```

Voorbeeld "dichtstbijzijnde werkende locatie":

```ts
const nearest = [...locations].filter((l) => l.status === 'working')
  .sort((a, b) => distanceKm(USER_POSITION, a) - distanceKm(USER_POSITION, b))[0];
```
